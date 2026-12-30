import json

from langgraph.config import get_stream_writer
from langgraph.graph import END, START, StateGraph
from pydantic import ValidationError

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
    except (ValueError, TypeError, AttributeError, ValidationError):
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


def graph(checkpointer=None, retriever=retrieve, responder=explain, router=proposal):
    flow = StateGraph(State)
    for name, fn in [
        ("calculate", analyze),
        ("retrieve", retriever),
        ("propose", router),
        ("explain", responder),
        ("remember", remember),
    ]:
        flow.add_node(name, fn)
    flow.add_edge(START, "calculate")
    flow.add_edge("calculate", "retrieve")
    flow.add_conditional_edges(
        "retrieve",
        lambda state: "propose" if state["context"].get("rows") else "explain",
        ["propose", "explain"],
    )
    flow.add_edge("propose", "explain")
    flow.add_edge("explain", "remember")
    flow.add_edge("remember", END)
    return flow.compile(checkpointer=checkpointer)
