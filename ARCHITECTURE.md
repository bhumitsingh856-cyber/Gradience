# Architecture

## Runtime boundaries

- apps/web uses the Next.js App Router. Landing visuals use a small canvas renderer. The interactive workspace loads client-side to avoid differences in floating-point SVG serialization between Node and browsers. Heavy editors and WebGL modules load on demand.
- packages/ml-engine contains pure data generators, analytical methods, model implementations and the algorithm registry. A Config holds data, seed and parameters. A Frame holds coefficients, intercept, centers and objective value. The adapter functions init, evaluate, next and train work without React. Non-iterative models compute directly.
- packages/experiment-engine owns a scoped Zustand store per workspace. Time travel stores compact model frames, capped at 1,001, plus up to 40 undo entries. The data is shared across frames. Metrics and derivatives are derived at read time. A manual edit starts a new timeline. Parameters that change only the next update preserve existing frames.
- packages/visualization-engine evaluates a smooth two-variable teaching objective using Gaussian peaks and a quadratic term. Central finite differences generate the descent trail. GSAP interpolates display frames only. The lesson surface instead evaluates MSE over a sampled grid of actual model parameters.
- The math inspector uses KaTeX. D3 extracts contour lines from numerical grids. The model chart uses SVG pointer events. Three.js and React Three Fiber render the loss mesh on demand. Visualization switches share a single run.
- Dexie stores versioned snapshots in IndexedDB. Local storage holds progress and preferences. Session storage transfers an imported or selected snapshot and holds code drafts. Stored snapshots validate shapes, sizes, finite ranges, model dimensions and recomputed losses.
- Browser Python runs inside a disposable blob worker created by an opaque-origin sandboxed iframe. A CSP restricts scripts and connection targets to runtime resources. Stop destroys the iframe. There are 60-second and output limits. This is client-side isolation with no hard memory quota. Avoid running hostile code. There is no Python execution endpoint.
- FastAPI runs fixed scikit-learn computations and enforces request limits. AI uses Clerk, Redis, LangGraph, LangChain, Pinecone and Postgres. The graph calculates facts, retrieves scoped text, creates a structured answer and records bounded dialogue. Commands are proposals passed through a typed allowlist, never evaluated as code. Only public learning is available without credentials.

## Extending the engine

Add a typed registry entry with slug, title, family, generator, explanation and difficulty. Implement the computation and metrics in the ML package. Provide controls, a view suited to the model, text, examples and a measurable challenge. Add seeded correctness, invalid-input and browser tests. For a new snapshot shape, provide an import migration before updating the version discriminator.

Numerical conventions matter. Regression uses MSE, ridge adds λw² and lasso adds λ|w|. The intercept is unpenalized. Polynomial terms use powers of x/4. PCA uses population covariance. KNN includes the query when evaluating on training rows. The validation split refits without those validation points. The training and validation tabs explicitly distinguish the active fit from the new fit.