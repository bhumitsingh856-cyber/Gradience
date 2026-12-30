# K-Means

Assign a point to the closest centroid using Euclidean distance. Move each nonempty center to the arithmetic mean of its assigned rows. The mean minimizes the within-group sum of squared distances. Reassignment cannot increase that objective, so inertia is nonincreasing in exact arithmetic.

## Example

For points (0,0), (2,0) and (9,0) with initial centers (0,0) and (9,0), the first two join center one. The new centers are (1,0) and (9,0). Inertia decreases from 4 to 2. The label numbers are arbitrary.

## Picking k

Evaluate several seeds and k values. Inertia usually falls with more centers, so decreasing inertia alone is not a model selection criterion. Look for diminishing returns and compare silhouette scores when defined.