import asyncio

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from agents.graph import graph
from main import app
from tools.experiment import Command

client = TestClient(app)
rows = [[1, 2, 0], [2, 4, 0], [3, 6, 1], [4, 8, 1]]


@pytest.mark.parametrize(
    "model", ["linear", "forest", "boosting", "svm", "hierarchical", "pca", "dbscan"]
)
def test_compute(model):
    res = client.post("/fit", json={"model": model, "rows": rows})
    assert res.status_code == 200
    data = res.json()
    if model == "linear":
        assert data["w"] == pytest.approx(2)
        assert data["loss"] == pytest.approx(0)
    if model == "forest":
        assert len(data["trees"]) == 30
        assert all(0 <= tree["score"] <= 1 for tree in data["trees"])
    if "grid" in data:
        assert len(data["grid"]) == 61**2


def test_data():
    for name in ["iris", "cancer", "wine", "digits"]:
        data = client.get("/data/" + name).json()
        assert len(data) <= 301
        assert data[0][-1] == "class"


def test_public_validation():
    assert (
        client.post("/fit", json={"model": "linear", "rows": rows * 100}).status_code
        == 422
    )
    assert client.post("/fit", json={"model": "exec", "rows": rows}).status_code == 422


def test_unauthenticated():
    assert (
        client.post("/tutor", json={"question": "test", "context": {}}).status_code
        == 401
    )


@pytest.mark.parametrize(
    "action,value", [("rate", 100), ("eval", 0), ("select", -1), ("highlight", 4)]
)
def test_commands(action, value):
    with pytest.raises(ValidationError):
        Command(action=action, value=value, reason="test")


def test_graph():
    async def retrieval(s):
        return {"passages": [], "sources": []}

    async def respond(s):
        return {"reply": {"answer": str(s["facts"]["next_weight"]), "command": None}}

    initial = {
        "context": {
            "algorithm": "linear",
            "weights": [1],
            "bias": 1,
            "parameters": {"rate": 0.1},
            "gradients": [2],
            "bias_gradient": 0,
            "selected": {"x": 2, "y": 4},
            "losses": [1, 0.5],
        },
        "question": "Next?",
    }
    state = asyncio.run(graph(None, retrieval, respond).ainvoke(initial))
    assert state["history"] == ["Next?", "0.8"]
    assert state["facts"]["last_loss_change"] == -0.5


def test_workers_graph(monkeypatch):
    """Exercise the real LangChain transport and graph without a provider account."""
    import json

    import httpx

    from services.llm import DEFAULT_MODEL, model

    for key in ("CF_ACCOUNT_ID", "CF_AI_API_TOKEN"):
        monkeypatch.setenv(key, "offline")
    monkeypatch.setenv("CLOUDFLARE_MODEL", DEFAULT_MODEL)
    model.cache_clear()
    calls = []

    def transport(req):
        assert req.url.path.endswith("/ai/run/" + DEFAULT_MODEL)
        body = json.loads(req.content)
        calls.append(body)
        if body.get("stream"):
            return httpx.Response(
                200,
                text='data: {"response":"Use "}\n\ndata: {"response":"0.05"}\n\ndata: [DONE]\n\n',
            )
        assert body["response_format"]["type"] == "json_schema"
        command = {"action": "rate", "value": 0.05, "reason": "Slow down"}
        return httpx.Response(
            200, json={"success": True, "result": {"response": json.dumps(command)}}
        )

    async def retrieve(s):
        return {
            "passages": ["A smaller rate shortens each step."],
            "sources": ["descent.mdx"],
        }

    async def run():
        llm = model()
        assert llm.bind_tools([Command]).kwargs["tools"]
        await llm.async_client.aclose()
        async with httpx.AsyncClient(
            base_url="https://api.cloudflare.com/client/v4",
            transport=httpx.MockTransport(transport),
        ) as http:
            llm.async_client = http
            initial = {
                "context": {"algorithm": "ridge", "rows": 2, "losses": [1, 2]},
                "question": "Please reduce my learning rate",
            }
            chunks = [
                d
                async for d in graph(retriever=retrieve).astream(
                    initial, stream_mode=["custom", "updates"]
                )
            ]
            assert (
                "".join(data for kind, data in chunks if kind == "custom") == "Use 0.05"
            )
            assert any(
                data["explain"]["reply"]["command"]["value"] == 0.05
                for kind, data in chunks
                if kind == "updates" and "explain" in data
            )

    try:
        asyncio.run(run())
        assert len(calls) == 2
    finally:
        model.cache_clear()


def test_clerk_origin_and_stream(monkeypatch):
    from types import SimpleNamespace

    from clerk_backend_api import Clerk

    from agents import tutor
    from routes import tutor as route

    monkeypatch.setenv("CLERK_SECRET_KEY", "offline")
    monkeypatch.setenv("WEB_ORIGIN", "https://learn.example")

    async def verify(self, request, options):
        return SimpleNamespace(
            is_signed_in=True,
            payload={"sub": "student", "azp": request.headers["origin"]},
        )

    async def reserve(uid):
        return uid == "student"

    async def events(uid, payload):
        assert uid == "student"
        yield tutor.event("token", "hello")
        yield tutor.event("answer", {"answer": "hello", "sources": [], "command": None})

    monkeypatch.setattr(Clerk, "authenticate_request_async", verify)
    monkeypatch.setattr(route, "configured", lambda: True)
    monkeypatch.setattr(route, "reserve", reserve)
    monkeypatch.setattr(tutor, "events", events)

    def ask(origin):
        return client.post(
            "/tutor",
            json={"question": "test", "context": {}},
            headers={"authorization": "Bearer offline", "origin": origin},
        )

    assert ask("https://wrong.example").status_code == 401
    reply = ask("https://learn.example")
    assert reply.status_code == 200
    assert "event: token" in reply.text and "event: answer" in reply.text
    assert reply.headers["content-type"].startswith("text/event-stream")


def test_memory_scoped_by_actor_and_chapter(monkeypatch):
    from contextlib import asynccontextmanager

    from langgraph.checkpoint.memory import InMemorySaver

    from agents import tutor

    db = InMemorySaver()

    @asynccontextmanager
    async def connection(*args):
        yield db

    async def retrieve(s):
        return {"passages": ["Fit a line."], "sources": ["linear.mdx"]}

    async def respond(s):
        return {"reply": {"answer": str(len(s.get("history", []))), "command": None}}

    monkeypatch.setenv("DATABASE_URL", "offline")
    monkeypatch.setattr(tutor.AsyncPostgresSaver, "from_conn_string", connection)
    monkeypatch.setattr(tutor, "graph", lambda db: graph(db, retrieve, respond))

    async def ask(actor, algorithm):
        payload = {"question": "Count", "context": {"algorithm": algorithm}}
        return [event async for event in tutor.events(actor, payload)][-1]

    async def run():
        assert '"answer": "0"' in await ask("alice", "linear")
        assert '"answer": "2"' in await ask("alice", "linear")
        assert '"answer": "0"' in await ask("bob", "linear")
        assert '"answer": "0"' in await ask("alice", "tree")

    asyncio.run(run())


def test_cors_preflight():
    from config.settings import origins

    def preflight(origin):
        return client.options(
            "/tutor",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "Authorization, Content-Type",
            },
        )

    origin = origins()[0]
    assert preflight(origin).headers["access-control-allow-origin"] == origin
    assert (
        "access-control-allow-origin"
        not in preflight("https://untrusted.invalid").headers
    )


@pytest.mark.parametrize(
    "question,route",
    [
        ("What is supervised learning?", "direct"),
        ("Explain this equation", "read"),
        ("Why is my loss increasing?", "inspect"),
        ("Please pause training", "action"),
        ("What happens if I increase my rate?", "inspect"),
    ],
)
def test_tutor_intents(question, route):
    from agents.graph import intent

    assert intent({"question": question, "context": {"rows": 20}}) == route


def test_course_context_and_retrieval(monkeypatch):
    from agents.graph import intent
    from routes.tutor import Context
    from tools import retrieval

    context = Context(track="deep", chapter="mlp", experiment="depth 2").model_dump()
    state = {"question": "Why did my loss change?", "context": context}
    assert intent(state) == "read"
    with pytest.raises(ValidationError):
        Context(track="deep", chapter="../secrets")

    class Index:
        async def asimilarity_search(self, query, **kwargs):
            assert kwargs["filter"] == {"source": {"$eq": "deep/mlp.mdx"}}
            return []

    monkeypatch.setattr(retrieval, "store", Index)
    with pytest.raises(ValueError, match="No indexed sources"):
        asyncio.run(retrieval.retrieve(state))


def test_database_driver_url(monkeypatch):
    from config.settings import database_url

    for scheme in ("postgresql", "postgresql+asyncpg", "postgresql+psycopg"):
        suffix = "://demo:a%40b@example.invalid/app?sslmode=require"
        monkeypatch.setenv("DATABASE_URL", scheme + suffix)
        assert database_url() == "postgresql" + suffix
