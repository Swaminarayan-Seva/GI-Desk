# GI Desk — Gurukul Intelligence

A conversational guide for **Gurukul Intelligence (GI)** and **Shree Swaminarayan Gurukul**, featuring Light & Dark themes, a Neural Circuit background, interactive GI module previews, and multilingual support (**English, Gujarati, Hindi, Kannada**).

## Features
- **Conversational GI Desk** with live AI responses via a local `.env`-backed proxy (`server.ps1`)
- **Multilingual UI & Replies**: English (`EN`), Gujarati (`ગુ`), Hindi (`हि`), and Kannada (`ಕ`)
- **Daily Wisdom Card** with translated quotes
- **Interactive Module Previews & Split Canvas**: GI Class, GI Exam, GI Evaluation, GI Analysis, GI Result, and Sampraday/Gurukul heritage
- **Neural Circuit Background** adapted for both Light and Dark themes
- **Thread History & Export**: Persistent local conversations (`localStorage`), command palette (`Ctrl/⌘K`), and Markdown export

## Local Setup (Windows)

1. Copy `.env.example` to `.env` and add your Gemini API key:
   ```powershell
   Copy-Item .env.example .env
   ```
   Edit `.env`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   GEMINI_FALLBACK_MODEL=gemini-3.5-flash
   ```
2. Start the local server:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\server.ps1
   ```
3. Open `http://127.0.0.1:4174/` in your browser.

## Deploy on Vercel

This repo includes `api/status.js` and `api/chat.js` (Node.js serverless equivalents of `server.ps1`).

1. Push the repository to GitHub (excluding `.env`).
2. Import the repository on [Vercel](https://vercel.com/new).
3. Add these **Environment Variables** in Vercel project settings:
   - `GEMINI_API_KEY` = your Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `GEMINI_FALLBACK_MODEL` = `gemini-3.5-flash`
4. Click **Deploy**.

## Security
- `.env` is excluded via `.gitignore` and blocked by `server.ps1` (HTTP `403`).
- Never commit your real API key to the repository.
