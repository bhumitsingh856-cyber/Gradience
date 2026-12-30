# Delivery roadmap

The application is in active development. The phases overlap where one shared component supports multiple lessons. See PROGRESS.md for measured coverage.

| Phase | Implemented | Remaining |
| --- | --- | --- |
| 1 · Foundation | Next.js and FastAPI workspace, branding, themes, navigation, dashboard, catalog, roadmap | Expand the course reader and landing tutor demonstration |
| 2 · Engines | Seeded datasets, model registry, typed runs, manual and iterative fitting, export, Dexie | Worker offload for the largest interactive calculations, saved chart preferences and complete preprocessing lineage |
| 3 · Linear regression | Fit, derivation, inspector, plots, practice, browser code and automated tests | More hand-graded scenarios, per-line annotation across every example, complete variable-to-mark highlighting and mobile assistive-technology checks |
| 4 · AI | Optional Clerk and LangGraph integration, structured commands, Pinecone ingestion, Redis limits, PostgreSQL checkpoints | Live tenant verification, broader indexed course, incremental stale-record cleanup, richer tools, cancellation and OAuth recovery |
| 5 · Core algorithms | Linear, logistic, polynomial, ridge, lasso, gradient descent, KNN and K-Means | Expand derivations, decision probes, regularization paths, quizzes and code variant coverage |
| 6 · Advanced | Decision tree, Gaussian Bayes, PCA, DBSCAN, SVM, random forest, gradient boosting, API agglomeration | Multiple regression, dendrogram UI, 3D PCA, other families, external boosters, tuning, robust statistics, interpretation, sequence and recommendation lessons |
| 7 · Platform | CSV, four teaching datasets, synthetic generators, basic preprocessing, comparison, code, local notes and revisions | Custom comparison datasets, collaborative links, California Housing, pipeline editor, expanded math and all syllabus subtopics |
| 8 · Release | Local tests, workflow, Docker, Compose and deployment configuration | Staging, security and accessibility review, load tests, observability, device coverage, provider configuration and release |

## Next module acceptance criteria

- Match a trusted numerical implementation on a fixed fixture and test boundary cases.
- Demonstrate how controls and geometry relate to each other. Document units and degenerate cases.
- Include an exercise graded by the real engine, a derivation, a worked example and executable code.
- Verify save and restore, undo, keyboard navigation and narrow layouts. Keep every non-AI action open to guests.
- Expand the ten roadmap summaries into the full requested syllabus. Keep newer ML domains out of this release.