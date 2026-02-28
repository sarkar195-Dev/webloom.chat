# WebLoom AI Builder MVP

`webloom.chat`-কে v0.app-style AI-powered web builder এ রূপান্তরের জন্য এই MVP তৈরি করা হয়েছে।

## কী আছে এখন

- Prompt → UI code generation (local fallback + optional external AI endpoint)
- Asset-aware prompt input (image/video/file/link তালিকা)
- Multi-file project model (`index.html`, `styles.css`)
- Live Preview via sandboxed `iframe`
- Built-in code editor (textarea ভিত্তিক)
- Project export (`.json`)
- Quick deploy shortcut (Vercel new project link)

## Tech

- Vite + React + TypeScript
- Tailwind CSS

## Run

```bash
npm install
npm run dev
```

## Optional AI backend integration

`VITE_AI_ENDPOINT` env var set করলে frontend ওই endpoint-এ POST করবে:

```json
{
  "systemPrompt": "...",
  "userPrompt": "...",
  "assets": "..."
}
```

Expected response: strict JSON string

```json
{
  "files": {
    "index.html": "...",
    "styles.css": "..."
  }
}
```

## Suggested next steps

1. Monaco Editor integration
2. Sandpack/WebContainer ভিত্তিক React runtime preview
3. Auth + project persistence (Supabase/Postgres)
4. Server-side OpenAI/Claude orchestration + safety filtering
5. One-click Vercel deploy with Git provider OAuth
