import json
import os

from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

from agents.graph import graph


def event(name, data):
    return f"event: {name}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


async def events(uid, payload):
    async with AsyncPostgresSaver.from_conn_string(os.environ["DATABASE_URL"]) as db:
        thread = json.dumps([uid, payload["context"]["algorithm"]])
        config = {"configurable": {"thread_id": thread}}
        sources = []
        answer = None
        async for kind, change in graph(db).astream(
            {**payload, "command": None}, config, stream_mode=["custom", "updates"]
        ):
            if kind == "custom":
                yield event("token", change)
            elif "retrieve" in change:
                sources = change["retrieve"]["sources"]
                yield event("sources", sources)
            elif "explain" in change:
                answer = change["explain"]["reply"]
            else:
                yield event("progress", next(iter(change)))
        if answer:
            yield event("answer", {**answer, "sources": sources})
