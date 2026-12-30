# Gradience progress · 31 December 2026

## Completed work

- Audited the previous build. It documented a phased stopping point and remaining features. No other cause for stopping was recorded. Migrated the working engines and tests into independent frontend and backend apps. Removed old workspace and provider wiring. The root README and AGENTS contain setup, API, design and engineering guidance.
- Rebuilt the landing view, navigation, catalog and workspace with charcoal and warm-white themes. Twelve workspaces share Learn, Mathematics, Playground, Implementation and Practice. Core lessons include model-specific MDX, live inspectors, locally graded challenges, notes, versioned experiments, undo, data editing, chart export and browser Python.
- Linear Regression includes residual squares, analytical and iterative fits, gradient derivation, multistep arithmetic, a loadable example, contour and 3D loss views, validation and evaluation. The 12 core models each have scratch, NumPy and scikit-learn programs. Ten introductory roadmap modules connect to chapters and assessments.
- Added comparison on studio data, a two-feature least-squares plane, 3D principal-axis projection, a dendrogram with three linkages, classifier decision grids, forest votes and bootstrap draws. The advanced labs are independent teaching views.
- Implemented optional Clerk and a Workers AI LangGraph with deterministic calculations, scoped Pinecone retrieval, JSON action validation, token streaming, PostgreSQL checkpoints and quotas. Only AI requires authentication. Updated CI, container definitions, Vercel and Render settings. No external deployment.

- Added 17 independent core lessons under /course, with local progress, numerical exercises, teaching examples and 2D demonstrations. The curriculum links back to the algorithm labs. Gradient Descent starts with a four-minute delivery and an interactive loss bowl before optional vector calculus.
- Moved classifier backgrounds to a cancellable worker and canvas-backed SVG image. KNN reuses a bounded candidate buffer. Validation and comparison fits now run in a separate worker. Memoized contour geometry and workspace metrics.
- Simplified the tutor to prepare, explain and remember. Preparation conditionally inspects a run, retrieves material or requests a validated proposal. Cleared per-turn facts and proposals before every response. Routing is heuristic and can miss unusual wording.

## Current task

Local implementation and verification. The next integration milestone is an authenticated tutor test with real provider settings. No hosted tenant has been connected.

## Verification

- Frontend unit tests passed 23 cases. Twenty new scratch and NumPy examples executed with local Python. The browser suite covers all three Linear Regression programs in Pyodide, including cancellation.
- Backend passed 24 pytest cases and Ruff. Coverage includes all seven fit endpoints, validation, Clerk rejection, CORS, account and chapter isolation with in-memory checkpoints, REST payloads through the real Cloudflare adapter with mock HTTP, typed actions and SSE. These checks use no provider credentials.
- Production build, TypeScript, ESLint and Ruff passed. The expanded browser suite covered 390, 820 and 1440 px layouts, two desktop accessibility scans and regression parity with scikit-learn. A separate 390 px inspection of all 12 Mathematics sections found no page overflow, inline math scrollbars or KaTeX errors.
- The 23-case production run passed 22 tests. The new inline Python editor timed out once during startup and passed in isolation. Changed the example button to wait for a mounted code block before it becomes available. Rebuilt production and reran both affected workflows three times each in fresh Chrome contexts. All six passed, including executing the example and checking the 0.3 output. The other 21 tests were not rerun after this targeted fix.

- A Chrome DevTools production comparison on /learn/knn#Playground swept the neighbor slider from 1 to 20 with one animation frame between changes and a 300 ms settling window. Main-thread ScriptDuration fell from 708.6 to 110.7 ms and TaskDuration from 835.4 to 152.4 ms. Plot descendants fell from 1,337 to 194. Single local observations on the default 75 rows exclude worker CPU time. Results do not establish a universal latency guarantee.
- Ran all 17 concept Python snippets against local Python. Compared optimized KNN with a stable full sort on 300 rows including ties. Checked all 17 lesson pages and graded answers at 390 px, the downhill interaction and worker redraw.

## Remaining work

1. Provision the services below before live AI verification. Run the indexing command and check sign-in redirects, token streaming, two independent users, quota enforcement and a safe action on a disposable experiment. Check transitions across browser reloads and supplement contextual tools with richer model-specific actions.
2. Continue the broader syllabus beyond the 12 core chapters. Add full chapter routing, implementations, assessments and saved state for the standalone advanced labs. Expand individual roadmap topics, preprocessing, ensembles, model selection, interpretation and the remaining traditional ML subjects. Add stepwise tree construction, deeper variable highlighting, regularization paths and repeated-split learning curves.
3. Extend dataset and experiment support with reproducible preprocessing recipes, complete chart preference restoration, a pipeline editor, additional datasets, optional share links and profiling of remaining synchronous diagnostics. Keep imports compatible with version 1. For each new model add a trusted numerical fixture, edge case, MDX example, graded exercise and mobile browser check.
4. Test container images, clean CI, hosted CORS and streaming, proxy limits, accessibility with assistive technology, performance, monitoring and operational recovery before any approved release.

## Known issues and limits

- Experiments hold up to 300 rows, two coordinates and a class. Three-dimensional teaching labs use generated data. Comparisons are supervised. Scaling in Dataset Studio operates on the entire sample, so fit transformations on training folds separately for rigorous validation.
- Python is browser-local with a 60-second limit and an output cap, without a hard memory quota. Public request limits are per peer and process. Remaining intensive paths include large chart exports, direct manual training steps and some evaluation plots. The indexer updates changed sources and trims shortened chapters. Retired or renamed source files need explicit cleanup.
- Local progress and drafts are origin-specific. Use the same host and port when restoring work. Only session storage carries AI handoff state. Without a Clerk publishable key, the guest modal explains setup. The server does not fabricate responses.

## External dependencies

Node 24, Corepack with pnpm 12.31.0, Python 3.12–3.14 and uv. First build retrieves Pyodide assets. Hosted AI needs Clerk, Cloudflare Workers AI, a 768-dimensional Pinecone index and PostgreSQL. Configure the two local environment files and run `uv run python index_content.py` from backend with the full checkout. Approval is still required for any external release.