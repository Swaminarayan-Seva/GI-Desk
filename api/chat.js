async function invokeGemini(targetModel, payload, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await response.text();
  return { code: response.status, body };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const apiKey = process.env.GEMINI_API_KEY || '';
  const defaultModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash';

  if (!apiKey) {
    return res.status(503).json({ error: 'Server API key not configured.' });
  }

  try {
    const data = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const messages = Array.isArray(data.messages) ? data.messages : [];

    const contents = messages.map((m) => ({
      role: m && (m.role === 'assistant' || m.role === 'model') ? 'model' : 'user',
      parts: [{ text: String(m && m.content ? m.content : '') }],
    }));

    if (contents.length === 0) {
      return res.status(400).json({ error: 'Missing messages.' });
    }

    const geminiPayload = {
      contents,
      generationConfig: { temperature: 0.65, maxOutputTokens: 1100 },
    };

    if (data.system) {
      geminiPayload.systemInstruction = { parts: [{ text: String(data.system) }] };
    }

    let chosenModel =
      typeof data.model === 'string' && /^[a-zA-Z0-9._-]+$/.test(data.model)
        ? data.model
        : defaultModel;

    let result = await invokeGemini(chosenModel, geminiPayload, apiKey);

    if (
      (result.code === 503 || result.code === 429 || result.code === 404) &&
      fallbackModel &&
      fallbackModel !== chosenModel
    ) {
      chosenModel = fallbackModel;
      result = await invokeGemini(chosenModel, geminiPayload, apiKey);
    }

    if (result.code < 200 || result.code >= 300) {
      let errMsg = `Upstream Gemini error (${result.code}).`;
      try {
        const parsedErr = JSON.parse(result.body);
        if (parsedErr && parsedErr.error && parsedErr.error.message) {
          errMsg = parsedErr.error.message;
        }
      } catch {
        // ignore JSON parse errors
      }
      return res.status(502).json({ error: errMsg });
    }

    const parsed = JSON.parse(result.body);
    const parts =
      parsed &&
      parsed.candidates &&
      parsed.candidates[0] &&
      parsed.candidates[0].content &&
      Array.isArray(parsed.candidates[0].content.parts)
        ? parsed.candidates[0].content.parts
        : [];

    const text =
      parts
        .filter((p) => p && p.text && !p.thought)
        .map((p) => p.text)
        .join('') || "I couldn't generate a response just now. Please try again.";

    return res.status(200).json({ text, model: chosenModel });
  } catch (err) {
    return res.status(500).json({ error: err && err.message ? err.message : 'Internal server error.' });
  }
};
