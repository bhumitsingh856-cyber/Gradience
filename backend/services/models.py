import numpy as np
from fastapi import HTTPException
from sklearn import cluster, decomposition, ensemble, svm
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error

from models.fit import Fit


def compute(req: Fit):
    a = np.asarray(req.rows, dtype=float)
    if np.abs(a).max() > 1e5:
        raise HTTPException(422, "Rescale features")
    x = a[:, :2]
    if req.model == "linear":
        m = LinearRegression().fit(x[:, :1], x[:, 1])
        return {
            "w": float(m.coef_[0]),
            "b": float(m.intercept_),
            "loss": float(mean_squared_error(x[:, 1], m.predict(x[:, :1]))),
        }
    if req.model == "pca":
        if not np.var(x, axis=0).sum():
            raise HTTPException(422, "No variance")
        model = decomposition.PCA(1).fit(x)
        return {
            "projection": model.transform(x).ravel().tolist(),
            "variance": float(model.explained_variance_ratio_[0]),
        }
    if req.model in ("hierarchical", "dbscan"):
        m = (
            cluster.AgglomerativeClustering(min(req.k, len(x)), compute_distances=True)
            if req.model == "hierarchical"
            else cluster.DBSCAN(eps=req.eps, min_samples=req.k)
        )
        labels = m.fit_predict(x)
        return {
            "labels": labels.tolist(),
            "merges": getattr(m, "children_", np.array([])).tolist(),
            "distances": getattr(m, "distances_", np.array([])).tolist(),
        }
    y = a[:, 2]
    if set(y) != {0, 1}:
        raise HTTPException(422, "Both binary classes required")
    m = {
        "svm": svm.SVC(C=req.c, gamma=req.gamma, kernel=req.kernel),
        "forest": ensemble.RandomForestClassifier(
            n_estimators=req.estimators,
            max_depth=req.depth,
            random_state=req.seed,
            n_jobs=1,
        ),
        "boosting": ensemble.GradientBoostingClassifier(
            n_estimators=req.estimators, max_depth=req.depth, random_state=req.seed
        ),
    }[req.model]
    m.fit(x, y)
    u = np.linspace(-5, 5, 61)
    grid = np.stack(np.meshgrid(u, u), axis=-1).reshape(-1, 2)
    scores = (
        m.decision_function(grid) if req.model == "svm" else m.predict_proba(grid)[:, 1]
    )
    return {
        "accuracy": m.score(x, y),
        "trees": [
            {
                "score": float(tree.predict_proba(x[:1])[0, 1]),
                "feature": int(tree.tree_.feature[0]),
                "sample": indices[:6].tolist(),
            }
            for tree, indices in zip(m.estimators_, m.estimators_samples_, strict=True)
        ]
        if req.model == "forest"
        else [],
        "grid": scores.tolist(),
        "support": getattr(m, "support_", np.array([])).tolist(),
        "importance": getattr(m, "feature_importances_", np.array([])).tolist(),
    }
