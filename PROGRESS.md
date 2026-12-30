# Gradience progress · 2026-12-30

## Current milestone

Local reference release for review. Phases 1–3 have working implementations. Follow-on work covers parts of phases 4–8. The eight-phase specification is still in progress. Start at /learn/linear. See ROADMAP.md for the remaining work by phase.

## Implemented

- Next.js App Router and FastAPI workspace, dark and light themes, responsive navigation, search, interactive landing objective and algorithm previews.
- Twelve TypeScript workspaces covering simple linear, logistic, polynomial, ridge and lasso regression, gradient descent on linear MSE, KNN, decision trees, Gaussian Naive Bayes, K-Means, PCA and DBSCAN. Tools and metrics depend on model type.
- Linear Regression includes point editing, residuals and squares, analytical fit, full-batch gradient steps, convergence bound, loss trace, 3D and contour views, coefficient controls, selected-row arithmetic, prediction explorer, per-row derivatives, direct and iterative implementations, validation fit and practice.
- Parameter histories, manual stepping, undo/redo, scrubbing, deterministic generators, spreadsheet-style edits, SVG/PNG export and local experiment revisions. Notes, bookmarks and completion are device-local.
- Ten roadmap units with short explanations and assessment questions. This is an introduction to each module. Most individual subtopics still need dedicated lessons.
- Dataset studio, shared-split comparison, evaluation plots, starter math explorer and sandboxed Python with local runtime assets. Scikit-learn runs inside Pyodide or via fixed FastAPI endpoints. The API also serves binary subsets of four teaching datasets, plus forest, SVM and boosting decision grids.
- Optional tutor uses Clerk, LangGraph, provider-configurable LangChain chat, Pinecone, Redis, PostgreSQL checkpoints and validated action proposals. Its local knowledge collection is small. No simulated AI success path.
- Dockerfiles, Compose, CI and provider deployment configuration. No public infrastructure created or modified.

## Decisions and limits

- The original folder was empty within a parent Git repository. No nested Git repository, commits, external publishing or changes to neighboring projects.
- Next 16.5.3 uses Webpack because the Turbopack development server panicked during responsive tests. Use Corepack with the pinned pnpm release. The local command line lacks a standalone pnpm binary.
- The interactive dataset limit is 300 rows with two coordinates and an optional class. Comparison currently uses built-in datasets. Teaching subsets are binary. The UI does not support large production datasets.
- Session snapshots record data, seed, coefficients, parameters, cursor and training history. Chart toggles and preprocessing recipes are not all captured. Only ordinary local persistence is expected across browser restarts.
- The public rate limiter is per process and peer address. The tutor has hourly quotas, context size and response caps. Shared deployment requires proxy and service-level rate-limit verification. The SSE client reports progress and waits for the entire structured response. Browser code isolation has a time and output cap but no hard memory quota.
- Frontend and API have independent test coverage. The hosted providers, Clerk OAuth return path, multi-user authorization, database persistence, live RAG, cloud deployment and Docker images have not been exercised. Secrets are absent. No AI capability should be described as live until tested against provisioned services.
- External setup is in .env.example and README.md. Configure Clerk, a chat model, embeddings, Pinecone, PostgreSQL and Redis. Run the indexing script once before AI use. Public lessons and browser execution need none of these keys.

## Verification

- Local Windows production build, TypeScript, ESLint and Ruff passed.
- Vitest passed 19 tests, including a React input test, analytical convergence, numerical gradients, seeded model reproducibility, ROC, silhouette and snapshot validation.
- Pytest passed 15 tests, including input validation, missing authentication, controlled tools, teaching datasets, seven model endpoints and a graph run using test doubles.
- Playwright passed all 17 production tests in 2.3 minutes at http://127.0.0.1:3100 with the local FastAPI service. The suite checks all page routes, desktop, tablet and mobile widths (1440, 820 and 390), model editing and training, diagnostics, CSV import, version restoration, bookmarks, theme, exports, divergence recovery and three Python examples including cancellation. No violations were reported by the two automated accessibility scans. Public Python package loading took a noticeable share of the suite.
- Verified that the local Clerk, PostgreSQL checkpointer, Pinecone, model, embeddings and Redis SDKs import. No external provider was contacted for AI testing.
- The scikit-learn comparison checks slope, intercept and MSE to ten decimal places on three seeded datasets. Browser checks use Chrome. Accessibility scans are automated WCAG A/AA checks on the home and linear lesson pages at desktop width. They are not a full accessibility audit.