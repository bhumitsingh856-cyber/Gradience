import json

from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

from agents.graph import graph
from config.settings import database_url


def event(name, data):
    return f"event: {name}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


async def events(uid, payload):
    async with AsyncPostgresSaver.from_conn_string(database_url()) as db:
        context = payload["context"]
        scope = [uid, context["algorithm"]]
        if context.get("chapter"):
            scope.extend([context.get("track"), context["chapter"]])
        thread = json.dumps(scope)
        config = {"configurable": {"thread_id": thread}}
        sources = []
        answer = None
        async for kind, change in graph(db).astream(
            {**payload, "command": None}, config, stream_mode=["custom", "updates"]
        ):
            if kind == "custom":
                yield event("token", change)
            elif "prepare" in change:
                sources = change["prepare"]["sources"]
                yield event("sources", sources)
            elif "explain" in change:
                answer = change["explain"]["reply"]
            else:
                yield event("progress", next(iter(change)))
        if answer:
            yield event("answer", {**answer, "sources": sources})
