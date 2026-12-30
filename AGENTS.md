# Gradience project instructions

Work inside this directory. Read README.md and PROGRESS.md first. Preserve user files, local environment settings and existing experiments. No external publishing or deployment without explicit approval. Continue through the full implementation backlog with no phase cutoff.

## Structure and conventions

- Keep frontend and backend independent with their own lockfiles, examples, tests and configs. No root package workspace. Use the pinned pnpm through Corepack and uv. The frontend uses Webpack after a local Turbopack development crash.
- Keep algorithm calculations in frontend/algorithms and scoped Zustand runs in frontend/store. Derive charts, gradients, history and metrics from the same frames. Preserve versioned IndexedDB imports, the 300-row limit and 1,001-frame limit. Add migrations before changing the snapshot version.
- Use MSE, unpenalized bias, ridge λw², lasso λ|w|, powers of x/4 and population covariance. KNN includes a training row when scoring itself. Evaluate on separate rows and fit transformations inside training folds.
- Add substantive MDX chapters in frontend/content. Connect Learn, Mathematics, Playground, Implementation and Practice. Include notation, derivations, numerical examples, a real experiment, limitations, evaluation, editable programs and graded challenges. Verify against numerical fixtures.
- Use the charcoal and warm-white themes, amber actions, mint data emphasis, Geist, Geist Mono and KaTeX. Reserve blue or purple for meaningful data encoding. Favor reading width, visible focus, progressive controls, keyboard alternatives, reduced motion and responsive plots. GSAP interpolates math demonstrations and Motion handles UI transitions. Inspect real browser renders.
- Keep guest access to all non-AI features. Keep Python execution inside the disposable sandboxed browser worker. FastAPI accepts fixed computations only. Clerk verification is mandatory for AI. Keep private credentials on the backend. Use ChatCloudflareWorkersAI in services/llm.py, LangGraph, Pinecone, PostgreSQL, Pydantic and SSE. Validate action bounds, require learner approval and keep memory scoped to verified users. No emulated success path.
- Deploy only to the approved Vercel and Render targets. Follow the independent commands in README.md. Check frontend types, lint, unit tests, production build and browser workflows plus backend pytest and Ruff. Keep meaningful tests consolidated inside each app.
- Update the single root PROGRESS.md with actual results, pending work and provider dependencies. Never claim hosted behavior from local fixtures.


## Learning and performance

Teach ideas before symbols. Start with a familiar example, invite a prediction, let readers change a value and explain what changed. Walk through small numbers before optional proofs. Keep one independent MDX page per core lesson, with a live calculation, runnable Python, an assessed question, a learning objective, prerequisites and verified further reading. Link the lesson to the relevant algorithm.

Avoid expensive fits or per-grid sorting during render. Use the classification worker for plot backgrounds and the fitting worker for comparisons and validation. Dispose workers, discard stale results and test numerical parity. Benchmark comparable production builds with Chrome DevTools script and task durations. Keep tutor routing conditional and proposals opt-in.