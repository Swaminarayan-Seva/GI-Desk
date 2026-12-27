# Local secure static + Gemini proxy server for Ask GI (port 4174)
# Keeps GEMINI_API_KEY strictly server-side inside .env (never exposed to browser JS)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$envPath = Join-Path $root ".env"
$config = @{}
if (Test-Path $envPath) {
  Get-Content $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#=\s]+)\s*=\s*(.*)\s*$') {
      $config[$matches[1]] = $matches[2].Trim()
    }
  }
}

$apiKey = if ($env:GEMINI_API_KEY) { $env:GEMINI_API_KEY } else { $config["GEMINI_API_KEY"] }
$model = if ($env:GEMINI_MODEL) { $env:GEMINI_MODEL } elseif ($config["GEMINI_MODEL"]) { $config["GEMINI_MODEL"] } else { "gemini-3.5-flash-lite" }
$fallbackModel = if ($config["GEMINI_FALLBACK_MODEL"]) { $config["GEMINI_FALLBACK_MODEL"] } else { "gemini-3.5-flash" }

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".json" = "application/json; charset=utf-8"
}

function Write-Json($resp, $status, $obj) {
  $json = ($obj | ConvertTo-Json -Depth 12 -Compress)
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $resp.StatusCode = $status
  $resp.ContentType = "application/json; charset=utf-8"
  $resp.ContentLength64 = $bytes.Length
  $resp.OutputStream.Write($bytes, 0, $bytes.Length)
  $resp.OutputStream.Close()
}

function Invoke-Gemini($targetModel, $payloadJson, $key) {
  $tmpIn = [System.IO.Path]::GetTempFileName()
  $tmpOut = [System.IO.Path]::GetTempFileName()
  try {
    [System.IO.File]::WriteAllText($tmpIn, $payloadJson, (New-Object System.Text.UTF8Encoding($false)))
    $url = "https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${key}"
    $httpCode = & curl.exe -s -m 30 -o $tmpOut -w "%{http_code}" -X POST -H "Content-Type: application/json" --data-binary "@$tmpIn" $url
    $bodyText = [System.IO.File]::ReadAllText($tmpOut, [System.Text.Encoding]::UTF8)
    return @{ code = [int]$httpCode; body = $bodyText }
  } finally {
    if (Test-Path $tmpIn) { Remove-Item $tmpIn -Force -ErrorAction SilentlyContinue }
    if (Test-Path $tmpOut) { Remove-Item $tmpOut -Force -ErrorAction SilentlyContinue }
  }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:4174/")
$listener.Start()
Write-Output "LISTENING http://127.0.0.1:4174/ (proxy=$([bool]$apiKey), model=$model)"

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $req = $ctx.Request
  $resp = $ctx.Response
  $path = $req.Url.AbsolutePath

  try {
    # Block access to hidden dotfiles like .env
    if ($path -match '/\.') {
      $resp.StatusCode = 403
      $resp.OutputStream.Close()
      continue
    }

    if ($path -eq "/api/status" -and $req.HttpMethod -eq "GET") {
      Write-Json $resp 200 @{
        live     = [bool]$apiKey
        provider = "gemini"
        model    = $model
        proxy    = $true
      }
      continue
    }

    if ($path -eq "/api/chat" -and $req.HttpMethod -eq "POST") {
      if (-not $apiKey) {
        Write-Json $resp 503 @{ error = "Server API key not configured." }
        continue
      }

      $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
      $rawReq = $reader.ReadToEnd()
      $reader.Close()
      $data = $rawReq | ConvertFrom-Json

      $contents = @()
      foreach ($m in $data.messages) {
        $role = if ($m.role -eq "assistant" -or $m.role -eq "model") { "model" } else { "user" }
        $contents += @{ role = $role; parts = @(@{ text = [string]$m.content }) }
      }
      if ($contents.Count -eq 0) {
        Write-Json $resp 400 @{ error = "Missing messages." }
        continue
      }

      $geminiPayload = @{
        contents = $contents
        generationConfig = @{ temperature = 0.65; maxOutputTokens = 1100 }
      }
      if ($data.system) {
        $geminiPayload.systemInstruction = @{ parts = @(@{ text = [string]$data.system }) }
      }
      $payloadJson = ($geminiPayload | ConvertTo-Json -Depth 12 -Compress)

      $chosenModel = if ($data.model -and $data.model -match '^[a-zA-Z0-9._-]+$') { $data.model } else { $model }
      $result = Invoke-Gemini $chosenModel $payloadJson $apiKey
      if (($result.code -eq 503 -or $result.code -eq 429 -or $result.code -eq 404) -and $fallbackModel -and $fallbackModel -ne $chosenModel) {
        $chosenModel = $fallbackModel
        $result = Invoke-Gemini $chosenModel $payloadJson $apiKey
      }

      if ($result.code -lt 200 -or $result.code -ge 300) {
        $errMsg = "Upstream Gemini error ($($result.code))."
        try {
          $parsedErr = $result.body | ConvertFrom-Json
          if ($parsedErr.error.message) { $errMsg = $parsedErr.error.message }
        } catch {}
        Write-Json $resp 502 @{ error = $errMsg }
        continue
      }

      $parsed = $result.body | ConvertFrom-Json
      $parts = $parsed.candidates[0].content.parts
      $text = ($parts | Where-Object { $_.text -and (-not $_.thought) } | ForEach-Object { $_.text }) -join ""
      if (-not $text) { $text = "I couldn't generate a response just now. Please try again." }

      Write-Json $resp 200 @{ text = $text; model = $chosenModel }
      continue
    }

    # Static file serving
    $rel = $path.TrimStart('/')
    if (-not $rel) { $rel = "index.html" }
    $full = Join-Path $root $rel
    $resolvedRoot = [System.IO.Path]::GetFullPath($root)
    $resolvedFull = [System.IO.Path]::GetFullPath($full)
    if ($resolvedFull.StartsWith($resolvedRoot) -and (Test-Path $resolvedFull -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($resolvedFull).ToLower()
      $resp.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($resolvedFull)
      $resp.ContentLength64 = $bytes.Length
      $resp.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $resp.StatusCode = 404
    }
    $resp.OutputStream.Close()
  } catch {
    try { Write-Json $resp 500 @{ error = $_.Exception.Message } } catch {}
  }
}
