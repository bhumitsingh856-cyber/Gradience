# Gradience API

Run the Web API at port 8000. The web app adds /api to the paths below. Interactive documentation is available at [Swagger UI](http://127.0.0.1:8000/docs).

| Method | Route | Access | Result |
| --- | --- | --- | --- |
| GET | /health | Public | Service status |
| GET | /data/{name} | Public | Header and up to 300 rows from two classes of iris, cancer, wine or digits. Columns ordered by decreasing variance |
| POST | /fit | Public | Model-specific numerical results |
| POST | /tutor | Clerk bearer token | SSE progress, answer or error |

## Fixed model fitting

```json
{"model":"linear","rows":[[1,2,0],[2,4,0],[3,6,1]],"seed":42}
```

Rows are [x, y, class]. Linear regression predicts y from x. Binary classifiers require both labels. Options include forest, boosting, svm, pca, hierarchical and dbscan. Classifiers return training accuracy and a 61 × 61 row-major decision grid over [−5,5]². SVM uses signed scores and support indices. Trees return positive-class probabilities and impurity importances. See the Pydantic Fit schema for bounded options.

The API limits POST bodies to 64 KB with Content-Length, fits to 300 rows, concurrency to two computations per process and requests to 120 per client address per minute per process. Review proxy address forwarding and distributed limits before a shared deployment.

## Tutor

```json
{"question":"What does the intercept mean?","context":{"algorithm":"linear","lesson":"Overview"}}
```

The allowed origin is checked using the session token. Redis limits a user to 20 requests in one hour. Input context is size-limited, output is capped at 950 tokens per call. A successful answer includes text, source identifiers and an optional command. Allowed actions are rate, step, start, pause, reset, generate, select and highlight. Only the client can apply a proposal. Dataset replacement and reset require confirmation.

The server returns 401 for missing or invalid sessions, 413 for invalid body size, 422 for validation errors, 429 for quotas and 503 for missing configuration. A failure after SSE starts produces an error event. No public endpoint accepts executable code.