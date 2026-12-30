import asyncio
from typing import Literal

import numpy as np
from fastapi import APIRouter
from sklearn import datasets
from starlette.concurrency import run_in_threadpool

from models.fit import Fit
from services.models import compute

router = APIRouter()
workers = asyncio.Semaphore(2)


@router.get("/health")
def health():
    return {"status": "ok"}


@router.get("/data/{name}")
def data(name: Literal["iris", "wine", "cancer", "digits"]):
    source = {
        "iris": datasets.load_iris,
        "wine": datasets.load_wine,
        "cancer": datasets.load_breast_cancer,
        "digits": datasets.load_digits,
    }[name]()
    mask = np.flatnonzero(source.target < 2)
    idx = np.random.default_rng(42).permutation(mask)[:300]
    values = source.data[idx]
    # Keep two binary classes. Put informative features first for the 2D editor.
    order = np.argsort(-np.var(values, axis=0))
    labels = [str(source.feature_names[i]) for i in order]
    return [labels + ["class"]] + np.column_stack(
        (values[:, order], source.target[idx])
    ).astype(str).tolist()


@router.post("/fit")
async def fit(req: Fit):
    async with workers:
        return await run_in_threadpool(compute, req)
