from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class Command(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    action: Literal[
        "rate", "step", "start", "pause", "reset", "generate", "select", "highlight"
    ]
    value: float
    reason: str = Field(max_length=500)

    @model_validator(mode="after")
    def bounds(self):
        if self.action == "rate" and not 0.0001 <= self.value <= 1:
            raise ValueError("Invalid rate")
        if self.action in ("select", "highlight") and not (
            self.value.is_integer()
            and 0 <= self.value < (4 if self.action == "highlight" else 300)
        ):
            raise ValueError("Invalid selection")
        return self
