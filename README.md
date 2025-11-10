## The Amnesiac LLM vs. The Nested Learner

**A product of Chandan AI Labs**

This Next.js experiment contrasts two learning paradigms inspired by the "Nested Learning" paper:

- **The Amnesiac LLM** &mdash; a stateless chat UI that proxies requests to OpenRouter. Clearing the context wipes its memory, demonstrating the limitations of a standard transformer.
- **The Nested Learner** &mdash; a simulated HOPE-style module that performs "self-modifications" by writing new facts to `data/nested-memory.json`, persisting even after the UI resets.

Teach both models the same fake fact (for example: `New fact: A 'Chrono-Wrench' is a sci-fi tool used for repairing time-loops.`), click **Clear Context**, and ask again to see which model remembers.

## Getting Started

1. Install dependencies:

	```bash
	npm install
	```

2. Provide OpenRouter credentials so the amnesiac column can contact a real LLM. The project ships with an `.env.local` stub you can edit directly:

	```bash
	OPENROUTER_API_KEY=your-openrouter-key
	OPENROUTER_MODEL=deepseek/deepseek-chat
	OPENROUTER_SITE_URL=http://localhost:3000
	OPENROUTER_APP_TITLE=Nested Learning Demo
	# optional safety limits
	OPENROUTER_MAX_OUTPUT_TOKENS=512
	OPENROUTER_MAX_HISTORY=12
	```

	By default the stateless column now targets `deepseek/deepseek-chat`. The optional limits keep each request comfortably under common credit caps; tweak them if you upgrade plans. Without an API key the column surfaces a helpful error, while the nested learner continues to work offline.

3. Start the development server:

	```bash
	npm run dev
	```

4. Open [http://localhost:3000](http://localhost:3000) and walk through the teaching flow in both columns.

## How the Nested Learner Works

- Incoming messages are processed by `app/api/chat-nested/route.ts`.
- New facts are extracted, normalized, and written to `data/nested-memory.json` via utility helpers in `lib/memory.ts`.
- Questions attempt a lookup and return the stored description, simulating a multi-level memory consolidation.

> **Note:** File system writes are suitable for local demos. If you deploy to a serverless environment (e.g., Vercel), switch the persistence layer to a database or KV store so updates survive across instances.

## Scripts

- `npm run dev` &mdash; start the development server.
- `npm run lint` &mdash; run ESLint.
- `npm run build` &mdash; create a production build.

## Production checklist

- [x] Animated flash cards now explain the demo flow for new viewers.
- [x] Default OpenRouter model upgraded to `deepseek/deepseek-chat`.
- [x] `.env.local` template included for quick credential setup.
- [x] UI polished with motion, hover states, and gradient accents suitable for launch content.

## Suggested Demo Flow

1. Ask both models: `What is a 'Chrono-Wrench'?`
2. Teach both: `New fact: A 'Chrono-Wrench' is a sci-fi tool used for repairing time-loops.`
3. Click **Clear Context** in both columns.
4. Ask again. The amnesiac column forgets; the nested learner recalls from the persisted file.

This "aha" moment highlights why Nested Learning offers a path beyond stateless transformers.
