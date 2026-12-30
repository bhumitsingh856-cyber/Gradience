# Gradience

A dark-first, interactive machine learning textbook and experiment lab. The reference lesson is [Linear Regression](http://127.0.0.1:3000/learn/linear). Visitors can edit data, inspect the math, train a model, save it and run Python without an account.

## Run locally

Use Node 24 with Corepack, pnpm 12.31.0, uv and Python 3.12–3.14. Run these commands from the Gradience directory. If pnpm is already on PATH, omit corepack.

```sh
corepack pnpm install --frozen-lockfile
node apps/web/assets.mjs --wheels
corepack pnpm dev
```

Open [Gradience](http://127.0.0.1:3000). The first asset preparation copies Monaco and Pyodide locally and downloads the associated scientific Python wheels using the Pyodide release manifest. No CDN requests are needed during a prepared lesson. For teaching datasets, additional classifiers and AI, run a second terminal.

```sh
cd apps/api
uv sync --frozen
uv run uvicorn main:app --host 127.0.0.1 --port 8000
```

Next proxies /api/* to the API. The browser lessons have no dependency on the Python service. Check [API health](http://127.0.0.1:8000/health) before integration tests.

## Try the reference lesson

1. Open Linear Regression, click Next iteration and compare MSE before and after. Use the arrows on the toolbar to replay stored frames.
2. Drag one point, enable squares and compare with the analytical solution. Editing the dataset reinitializes training. Undo restores the previous run.
3. Inspect observation contributions, the contour map and the 3D surface. Raise α to explore instability. Use an interactive desktop with WebGL 2 for 3D.
4. Open Implementation and run each implementation. Reset code to embed the latest dataset. The NumPy and scikit-learn examples solve the fit directly. The scratch implementation takes 100 updates from zero.
5. Save the run, change a parameter and save again. Find revisions under Learn → Saved experiments. Export JSON to share a copy, including all observations. Only import files from sources you trust.

## Checks

```sh
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm test
corepack pnpm build
corepack pnpm e2e
cd apps/api
uv run pytest -q
uv run ruff check *.py
```

The browser suite uses installed Chrome locally and Playwright Chromium on CI. Run both servers locally before the suite. Webpack is selected after a reproducible local Turbopack crash during browser testing. The server and build read the same pnpm workspace. Keep generated public assets out of source control.

## Optional AI setup

Copy only the corresponding entries from .env.example to apps/web/.env.local and apps/api/.env. Set the Clerk publishable key and enable Google and GitHub in the Clerk application. Set the backend secret and the exact allowed origin, including the port. Use one origin consistently. Configure the model, embeddings key, Pinecone index matching the embedding dimension, PostgreSQL and Redis. From apps/api, run `uv run python index_content.py` to initialize checkpoints and upsert the local content. Start with LangSmith tracing off. When adding a model vendor, install its LangChain provider, change CHAT_MODEL and set provider-specific credentials. The included embedding adapter still uses OpenAI.

Before deploying AI, test redirects, origin checks, identity isolation, ingestion and limits with a staging tenant. AI sends a subset of experiment data and can include code when requested from Implementation. Review retention, privacy and vendor settings before using sensitive material.

## Deployment

For an isolated local stack, run `docker compose up --build`. PostgreSQL and Redis can be enabled with the tutor profile and a POSTGRES_PASSWORD. Configure the API environment to use those service hostnames. For Vercel, use apps/web as the project root with access to the monorepo parent and set API_ORIGIN at build time. For Railway use the repository root and apps/api/railway.toml. Connect Neon via DATABASE_URL and TLS Redis via REDIS_URL. Avoid caching SSE. The workflow under .github/workflows assumes this folder becomes the repository root. This checkout lives under a parent Git repository, which was left intact.

See [progress and limitations](PROGRESS.md), [architecture](ARCHITECTURE.md), [API](API.md), [design system](DESIGN_SYSTEM.md) and [roadmap](ROADMAP.md).