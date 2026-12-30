from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class Fit(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    model: Literal[
        "linear", "forest", "boosting", "svm", "pca", "hierarchical", "dbscan"
    ]
    rows: list[tuple[float, float, int]] = Field(min_length=3, max_length=300)
    seed: int = Field(42, ge=0, le=2147483647)
    k: int = Field(3, ge=1, le=20)
    c: float = Field(1, ge=0.001, le=100)
    gamma: float = Field(0.5, ge=0.001, le=30)
    kernel: Literal["linear", "rbf", "poly"] = "rbf"
    depth: int = Field(4, ge=1, le=10)
    estimators: int = Field(30, ge=1, le=100)
    eps: float = Field(0.7, ge=0.001, le=10)
