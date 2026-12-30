from typing import TypedDict


class State(TypedDict, total=False):
    question: str
    context: dict
    history: list[str]
    facts: dict
    sources: list[str]
    passages: list[str]
    reply: dict
    command: dict | None
