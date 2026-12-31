import asyncio
import json
import logging
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field, FiniteFloat, model_validator

from config.settings import configured
from services.auth import user
from services.usage import reserve

router = APIRouter()
logger = logging.getLogger(__name__)


class Context(BaseModel):
    model_config = ConfigDict(extra="forbid")
    algorithm: Literal[
        "general",
        "linear",
        "descent",
        "logistic",
        "knn",
        "kmeans",
        "tree",
        "pca",
        "dbscan",
        "polynomial",
        "ridge",
        "lasso",
        "bayes",
    ] = "general"
    lesson: str = "General"
    track: Literal["deep", "fundamentals"] | None = None
    chapter: str | None = Field(None, pattern=r"^[a-z0-9-]{1,64}$")
    experiment: str | None = Field(None, max_length=1500)
    completed: str = ""
    code: str | None = Field(None, max_length=2200)
    iteration: int = Field(0, ge=0, le=1000)
    playing: bool = False
    parameters: dict[str, FiniteFloat | bool] = {}
    weights: list[FiniteFloat] = Field(default_factory=list, max_length=8)
    centers: list[dict[str, FiniteFloat]] = Field(default_factory=list, max_length=20)
    class_counts: dict[str, int] = Field(default_factory=dict)
    covariance: tuple[FiniteFloat, FiniteFloat, FiniteFloat] | None = None
    rule: str | None = Field(None, max_length=800)
    bias: FiniteFloat = 0
    losses: list[FiniteFloat] = Field(default_factory=list, max_length=10)
    metrics: dict[str, FiniteFloat | None] = {}
    gradients: list[FiniteFloat] = []
    bias_gradient: FiniteFloat = 0
    selected: dict[str, FiniteFloat] = {}
    prediction: FiniteFloat = 0
    variable: str = ""
    rows: int = Field(0, ge=0, le=300)
    mean_x: FiniteFloat = 0
    mean_y: FiniteFloat = 0

    @model_validator(mode="after")
    def validate_linear(self):
        if (
            self.rows
            and self.algorithm in ("linear", "descent")
            and not (
                self.weights
                and self.gradients
                and {"x", "y"} <= self.selected.keys()
                and "rate" in self.parameters
            )
        ):
            raise ValueError("Incomplete experiment")
        return self


class Question(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    question: str = Field(min_length=1, max_length=1600)
    context: Context


@router.post("/tutor")
async def tutor(body: Question, uid: Annotated[str, Depends(user)]):
    payload = body.model_dump()
    if len(json.dumps(payload["context"], ensure_ascii=False)) > 8500:
        raise HTTPException(422, "Shorten experiment context")
    if not configured():
        raise HTTPException(503, "Tutor configuration incomplete")
    try:
        available = await reserve(uid)
    except Exception as exc:
        raise HTTPException(503, "Usage service unavailable") from exc
    if not available:
        raise HTTPException(429, "Hourly budget reached")
    from agents.tutor import event, events

    async def stream():
        try:
            async with asyncio.timeout(75):
                async for item in events(uid, payload):
                    yield item
        except Exception as exc:  # noqa: BLE001 - avoid disclosing provider data
            logger.error("Tutor request failed (%s)", type(exc).__name__)
            yield event("error", "Unable to complete this question.")

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no"},
    )
