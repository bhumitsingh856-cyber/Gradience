import json
import logging
import re

from langgraph.config import get_stream_writer
from langgraph.graph import END, START, StateGraph

from agents.prompts import ROUTER, TEACHER
from agents.state import State
from services.llm import model
from tools.experiment import Command
from tools.mathematics import analyze
from tools.retrieval import retrieve


def payload(state, fields):
    return json.dumps(
        {k: state.get(k) for k in fields}, ensure_ascii=False, allow_nan=False
    )


async def proposal(s: State):
    context = s["context"]
    allowed = ["none", "reset", "generate", "select"]
    name = context.get("algorithm")
    if name in ("linear", "descent"):
        allowed.append("highlight")
    if name in (
        "linear",
        "descent",
        "logistic",
        "polynomial",
        "lasso",
        "ridge",
        "kmeans",
    ):
        allowed.extend(["step", "start", "pause"])
        if name != "kmeans":
            allowed.append("rate")
    schema = Command.model_json_schema()
    schema["properties"]["action"]["enum"] = allowed
    raw = (
        await model()
        .bind(
            response_format={"type": "json_schema", "json_schema": schema},
            max_tokens=180,
        )
        .ainvoke(
            [
                ("system", ROUTER),
                ("human", payload(s, ["context", "question", "facts"])),
            ]
        )
    )
    try:
        obj = json.loads(raw.text)
        if obj.get("action") not in allowed or obj["action"] == "none":
            return {"command": None}
        cmd = Command.model_validate(obj)
        if cmd.action == "select" and cmd.value >= context["rows"]:
            return {"command": None}
        return {"command": cmd.model_dump()}
    except (ValueError, TypeError, AttributeError):
        return {"command": None}


async def explain(s: State):
    writer = get_stream_writer()
    message = payload(
        s, ["history", "context", "facts", "passages", "question", "command"]
    )
    parts = []
    async for chunk in model().astream([("system", TEACHER), ("human", message)]):
        if chunk.text:
            parts.append(chunk.text)
            writer(chunk.text)
    answer = "".join(parts).strip()
    if not answer:
        raise ValueError("Empty model output")
    return {"reply": {"answer": answer, "command": s.get("command")}}


def remember(s: State):
    return {
        "history": (
            s.get("history", []) + [s["question"][:500], s["reply"]["answer"][:800]]
        )[-6:]
    }


def intent(s: State):
    """Prefer explanation when a question mentions an action hypothetically."""
    q = s["question"].strip().lower()
    c = s["context"]
    if c.get("chapter") and c.get("track"):
        return "read"
    if c.get("rows") and re.search(
        r"^(?:(?:could|can|would) you |please |let's )*(?:set|change|adjust|lower|increase|decrease|reduce|start|train|run|pause|stop|reset|generate|highlight|select|step|take a step)\b",
        q,
    ):
        return "action"
    if (c.get("rows") or c.get("weights")) and re.search(
        r"\b(my|this run|next|loss|diverg\w*|increas\w*|current|prediction|selected|accuracy|weights?|gradient|residual|iteration|converg\w*)\b",
        q,
    ):
        return "inspect"
    if re.search(
        r"\b(lesson|chapter|source\w*|reference\w*|derive|derivation|formula|equation|course|explain|compare|example\w*)\b",
        q,
    ):
        return "read"
    return "direct"


def graph(checkpointer=None, retriever=retrieve, responder=explain, router=proposal):
    async def prepare(state: State):
        # Never carry a previous turn's proposal, sources or computed values forward.
        result = {"facts": {}, "command": None, "passages": [], "sources": []}
        route = intent(state)
        if route in ("inspect", "action"):
            result.update(analyze(state))
        try:
            if route == "action":
                result.update(await router({**state, **result}))
            elif route == "read":
                result.update(await retriever(state))
        except Exception as exc:  # noqa: BLE001 - isolate optional provider failures from the answer stream
            logging.getLogger(__name__).warning(
                "Tutor %s unavailable (%s)", route, type(exc).__name__
            )
            result["facts"]["unavailable"] = route
        return result

    flow = StateGraph(State)
    flow.add_node("prepare", prepare)
    flow.add_node("explain", responder)
    flow.add_node("remember", remember)
    flow.add_edge(START, "prepare")
    flow.add_edge("prepare", "explain")
    flow.add_edge("explain", "remember")
    flow.add_edge("remember", END)
    return flow.compile(checkpointer=checkpointer)
