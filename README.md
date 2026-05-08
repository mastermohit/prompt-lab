# Prompt Lab

Prompt Lab is a side-by-side prompt testing workbench for AI engineers.

It lets you write a system prompt and user message separately, run the same prompt against multiple models, compare streamed outputs in parallel, save prompt versions, inspect prompt diffs, and review local run history with token, latency, and cost metadata.

## Current Features

- Separate `system` and `user` prompt inputs
- Side-by-side model comparison
- Streaming output for Anthropic and OpenAI models
- Prompt version save, reload, rename, and delete
- Visual prompt diff with inline word-level highlighting
- Run history with saved prompts, output, and usage metadata
- Estimated token cost per run
- Local persistence via `localStorage`

## Tech Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- Anthropic SDK
- OpenAI SDK

## Supported Models

Anthropic:
- `claude-sonnet-4-6`
- `claude-haiku-4-5`

OpenAI:
- `gpt-4o`
- `gpt-4.1-mini`

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file:

```bash
cp .env.example .env.local
```

If `cp` is not available on Windows PowerShell, use:

```powershell
Copy-Item .env.example .env.local
```

3. Add your API keys to `.env.local`:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

4. Start the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Scripts

- `npm run dev` starts the local dev server
- `npm run build` creates a production build
- `npm run lint` runs ESLint

## Project Notes

- Prompt versions and run history are currently stored in the browser with `localStorage`.
- The API route lives in `src/app/api/run/route.ts`.
- The main interface lives in `src/app/page.tsx`.
- The project uses `next dev --webpack` and `next build --webpack` for compatibility in this Windows environment.

## Roadmap Ideas

- Database-backed persistence
- Auth and multi-device sync
- Shareable runs and prompt snapshots
- Prompt variables and templates
- Richer evaluation rubrics across outputs

