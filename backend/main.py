from collections import OrderedDict
from time import monotonic

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config.settings import origins
from routes.public import router as public
from routes.tutor import router as tutor

app = FastAPI(title="Gradience", version="2.0")
app.include_router(public)
app.include_router(tutor)
buckets = OrderedDict()


def rate(key, limit):
    now = int(monotonic() / 60)
    stamp, hits = buckets.pop(key, (now, 0))
    if stamp != now:
        hits = 0
    buckets[key] = (now, hits + 1)
    if len(buckets) > 5000:
        buckets.popitem(last=False)
    return hits < limit


@app.middleware("http")
async def limits(request: Request, call_next):
    if request.method == "POST":
        length = request.headers.get("content-length")
        if length is None or not length.isdigit() or int(length) > 64000:
            return JSONResponse({"detail": "Provide Content-Length up to 64 KB"}, 413)
    if request.url.path != "/health" and not rate(
        request.client.host if request.client else "local", 120
    ):
        return JSONResponse({"detail": "Request limit reached"}, 429)
    return await call_next(request)


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins(),
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)


if __name__ == "__main__":
    import asyncio
    import os

    import uvicorn

    # Psycopg's async driver requires a selector loop on Windows.
    config = uvicorn.Config(app, host="127.0.0.1", port=int(os.getenv("PORT", "8000")))
    asyncio.run(
        uvicorn.Server(config).serve(),
        loop_factory=asyncio.SelectorEventLoop if os.name == "nt" else None,
    )
