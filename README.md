# AI Resume Checker

React + Vite app that scores a resume, flags weak lines, and matches it against a job description.

## Run
```bash
npm install
npm run dev
```
Open the URL Vite prints (usually http://localhost:5173).

## Features
- Upload PDF, DOCX, TXT or paste text
- Score out of 100: contact details, structure, content quality, length and tone, job match
- Marked-up resume: weak phrases, numbers and action verbs highlighted
- Keyword match against a pasted job description
- Optional Claude review (paste an Anthropic API key; for production move this call to a backend)

## Structure
- `src/utils/analyzer.js` – scoring rules (edit weights and word lists here)
- `src/utils/parseFile.js` – PDF/DOCX/TXT text extraction
- `src/utils/aiReview.js` – optional Claude API call
- `src/components/` – ScoreRing, Annotated

## Windows "Application Control policy has blocked this file" fix
This project uses `@rollup/wasm-node` and `esbuild-wasm` (via `overrides` in package.json) so no native
`.node`/`.exe` binaries are loaded. Just run: `npm install` then `npm run dev`.
If you previously installed, delete `node_modules` and `package-lock.json` first.
