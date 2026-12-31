# Gradience

Gradience has two independent learning tracks with local practice progress. Open [Machine Learning](http://127.0.0.1:3000/roadmap) for 42 core lessons including a [16-lesson ensemble path](http://127.0.0.1:3000/ensembles) and a [shared Python benchmark](http://127.0.0.1:3000/course/selection) with graded practice. Try [Gradient Descent](http://127.0.0.1:3000/learn/descent) to see why an update can overshoot. For a full regression experiment start with [Linear Regression](http://127.0.0.1:3000/learn/linear). Load the three-trip example in Mathematics and step twice in Playground. The mean squared error falls from 12.66667 to 0.56147. Switch sections to inspect the derivatives or run Python on the same data.

Open [Deep Learning](http://127.0.0.1:3000/deep) for 66 lessons in nine sections. Explore the [network playground](http://127.0.0.1:3000/deep/mlp), [attention](http://127.0.0.1:3000/deep/attention) or [practical PyTorch](http://127.0.0.1:3000/deep#track-8). Use Step and Back or select a calculation row. Playback has three speeds. Each lesson has a distinct simulation, a worked calculation, a manual Python exercise and a PyTorch example. Select **Try the manual calculation in Python** to run just the arithmetic in the browser worker. The editable download includes both examples. The browser simulations use small illustrative calculations. With uv installed, open a terminal in your download folder and run a saved script, for example `uv run --isolated --no-project --python 3.12 --with torch --with numpy python project_lesson.py`. CPU is sufficient. The mixed precision lesson enables CUDA when available. First use requires downloading dependencies.

The lesson tutor sends the track, chapter, practice IDs and a bounded snapshot of the displayed simulation only when you ask a question. Re-run the existing content indexer after adding or changing lessons. Weights, labels and datasets in the deep learning labs are illustrative. No Python training job is sent to the API.

## Run locally

Use Node 24 with Corepack, pnpm 12.31.0, uv and Python 3.12–3.14. Run each block from the project root in a separate terminal.

```sh
cd frontend
corepack pnpm install --frozen-lockfile
corepack pnpm dev --hostname 127.0.0.1
```

The first dev or build run prepares Monaco, Pyodide and checksum-verified Python wheels. It needs internet access. Open [the frontend](http://127.0.0.1:3000). Chapters, interactive training, local saves and browser Python work independently. Python runs in an isolated browser worker with output and time limits. Avoid running untrusted programs. Saved runs and JSON exports include dataset rows.

```sh
cd backend
uv sync --frozen
uv run python main.py
```

The browser calls FastAPI directly. [Health](http://127.0.0.1:8000/health) checks the web process. [API docs](http://127.0.0.1:8000/docs) describe public teaching datasets, fixed scikit-learn fits and the authenticated tutor. The optional local container setup uses `docker compose up --build`. The tutor profile adds PostgreSQL with a required local POSTGRES_PASSWORD.

## API reference

- GET /data/{name} returns a header and up to 300 observations from two classes of iris, wine, cancer or digits, with higher-variance columns first.
- POST /fit accepts JSON such as `{"model":"linear","rows":[[1,2,0],[2,4,0],[3,6,1]]}`. Each row contains x, y and class. Classifiers require both classes and return a 61 × 61 decision grid over [−5,5]². Available models include linear, forest, boosting, svm, pca, hierarchical and dbscan.
- POST /tutor requires a Clerk bearer token and JSON such as `{"question":"What does the intercept mean?","context":{"algorithm":"linear","lesson":"Learn"}}`. Expect progress, sources, token and answer events or an error. Proposed actions include rate, step, start, pause, reset, generate, select and highlight.
- The API accepts POST bodies with Content-Length up to 64 KB, two concurrent fits and 120 requests per peer address per minute per process. Check proxy forwarding before public use. HTTP 401 indicates a missing or invalid session, 413 a size issue, 422 invalid input, 429 a limit and 503 an unavailable service.

## Optional AI

To provision Pinecone from code, set PINECONE_API_KEY in backend/.env and run `uv run python -m services.pinecone_index` from backend. A blank PINECONE_INDEX defaults to gradience and is saved after readiness verification. The command checks existing indexes without replacing them. For new indexes, PINECONE_CLOUD and PINECONE_REGION default to aws and us-east-1. Content ingestion is a separate step.

Copy `frontend/.env.example` to `frontend/.env.local` and `backend/.env.example` to `backend/.env` if needed. Preserve existing files. Only the API URL and Clerk publishable key are public. Use one exact browser origin, including scheme and port, in Clerk and WEB_ORIGIN. Enable the desired sign-in methods in Clerk.

1. Supply CLERK_SECRET_KEY, CF_ACCOUNT_ID and CF_AI_API_TOKEN on the backend. The token needs Workers AI inference access. Keep the configured [Llama 3.3 model](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) or verify equivalent REST streaming and JSON support before changing it.
2. Set DATABASE_URL to PostgreSQL with table creation rights. Set PINECONE_API_KEY and PINECONE_INDEX for a 768-dimensional cosine index using [BGE base English](https://developers.cloudflare.com/workers-ai/models/bge-base-en-v1.5/).
3. From a trusted checkout containing both folders, run `uv run python index_content.py` inside backend. This sets up usage and LangGraph tables and uploads changed MDX passages to namespace `gradience-bge-v2`. Repeat after content edits. GRADIENCE_CONTENT can point at another copy of frontend/content. The running server needs only the backend folder.
4. Restart both applications. Test sign-in, a drafted question, source references, streamed answers, a confirmed step and separation between two accounts before enabling AI for learners.

The tutor sends a question, lesson state, active model summary and sometimes an implementation excerpt. PostgreSQL stores graph checkpoints. Review retention and access before using personal data. The backend enforces 20 questions per account per clock hour. It uses [langchain-cloudflare](https://pypi.org/project/langchain-cloudflare/) over REST. For explicit experiment changes a separate [structured request](https://developers.cloudflare.com/workers-ai/features/json-mode/) proposes an action. Pydantic checks it and the browser asks the learner before applying it. The tutor routes simple questions directly, retrieves chapter material for lesson questions and inspects live values for diagnostics. Text streams independently by SSE. There is no fallback provider.

## Deployment settings

| Setting | [Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) | [Render](https://render.com/docs/deploy-fastapi) |
| --- | --- | --- |
| Root | frontend | backend |
| Runtime | Next.js, Node 24 | Python 3.13 |
| Install / build | `corepack pnpm install --frozen-lockfile` then `corepack pnpm build` | `pip install uv && uv sync --frozen --no-dev` |
| Start | Vercel manages Next.js. Locally use `corepack pnpm start` | `.venv/bin/uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Configuration | frontend/vercel.json | backend/render.yaml, health path `/health` |

Use the Render HTTPS origin without a path as NEXT_PUBLIC_API_URL. Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY before the Vercel build. Redeploy the frontend after changing either public value. On Render set WEB_ORIGIN to the exact Vercel production origin. Separate additional trusted origins with commas. Configure the backend variables above in Render and run indexing against the target services from a trusted checkout. The Render Blueprint path is `backend/render.yaml` relative to the repository root. Keep automatic deployment off until approved.

Verify the production health check, CORS preflight, Clerk authorized party and unbuffered POST /tutor responses. Allow up to 75 seconds per answer and preserve `text/event-stream` and `Cache-Control: no-store, no-transform` through any proxy. Never forward API secrets into a frontend build.

## Checks

Inside frontend run `corepack pnpm typecheck`, `corepack pnpm lint`, `corepack pnpm test` and `corepack pnpm build`. With both servers running, use `corepack pnpm e2e`. Set GRADIENCE_URL to target a different local frontend port. The local suite uses installed Chrome, CI uses Playwright Chromium. Run the guest modal test without Clerk keys.

Inside backend run `uv run python -m pytest -q` and `uv run ruff check .`. Provider fixtures operate offline. [Progress and open work](PROGRESS.md) tracks what has actually been verified.
