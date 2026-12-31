from agents.state import State
from services.vectorstore import store


async def retrieve(s: State):
    algorithm = s["context"].get("algorithm", "general")
    filters = (
        {}
        if algorithm == "general"
        else {"filter": {"algorithm": {"$in": [algorithm, "general"]}}}
    )
    c = s["context"]
    if c.get("chapter") and c.get("track"):
        filters = {"filter": {"source": {"$eq": f"{c['track']}/{c['chapter']}.mdx"}}}
    docs = await store().asimilarity_search(s["question"], k=4, **filters)
    if not docs:
        raise ValueError("No indexed sources for this lesson")
    return {
        "passages": [d.page_content[:1250] for d in docs],
        "sources": list(dict.fromkeys(d.metadata["source"] for d in docs)),
    }
