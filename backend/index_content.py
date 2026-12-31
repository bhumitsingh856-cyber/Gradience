"""Run from the backend folder after selecting a 768-dimensional Pinecone index."""

import asyncio
import os
import re
from pathlib import Path

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
from psycopg import AsyncConnection

from config.settings import ROOT, database_url
from services.vectorstore import store


async def main():
    database = database_url()
    async with AsyncPostgresSaver.from_conn_string(database) as saver:
        await saver.setup()
    async with await AsyncConnection.connect(database) as conn:
        await conn.execute(
            "CREATE TABLE IF NOT EXISTS gradience_usage(uid TEXT PRIMARY KEY, period TIMESTAMPTZ NOT NULL, requests INT NOT NULL)"
        )
        await conn.execute(
            "CREATE TABLE IF NOT EXISTS gradience_sources(source TEXT PRIMARY KEY, body TEXT NOT NULL, chunks INT NOT NULL)"
        )
        index = store()
        root = Path(
            os.getenv("GRADIENCE_CONTENT", ROOT.parent / "frontend" / "content")
        )
        files = sorted(root.rglob("*.mdx"))
        if not files:
            raise FileNotFoundError("Provide frontend/content with GRADIENCE_CONTENT")
        chunker = RecursiveCharacterTextSplitter(
            chunk_size=1050, chunk_overlap=100, separators=["\n## ", "\n\n", "\n", " "]
        )
        for path in files:
            source = path.relative_to(root).as_posix()
            text = re.sub(
                r"</?[A-Z][^>]*>|</?(details|summary)>",
                "",
                path.read_text(encoding="utf-8"),
            )
            current = await (
                await conn.execute(
                    "SELECT body,chunks FROM gradience_sources WHERE source=%s",
                    (source,),
                )
            ).fetchone()
            if current and current[0] == text:
                continue
            algorithm = path.stem if path.parent.name == "algorithms" else "general"
            metadata = {
                "algorithm": algorithm,
                "module": path.parent.name,
                "source": source,
                "lesson_id": path.stem,
                "version": 2,
                "content_type": "chapter",
                "topic": path.stem,
            }
            docs = chunker.create_documents([text], [metadata])
            await index.aadd_documents(
                docs, ids=[f"{source}:{i}" for i in range(len(docs))]
            )
            if current and current[1] > len(docs):
                await index.adelete(
                    ids=[f"{source}:{i}" for i in range(len(docs), current[1])]
                )
            await conn.execute(
                "INSERT INTO gradience_sources VALUES(%s,%s,%s) ON CONFLICT(source) DO UPDATE SET body=excluded.body,chunks=excluded.chunks",
                (source, text, len(docs)),
            )
            await conn.commit()


if __name__ == "__main__":
    # Psycopg requires a selector loop on Windows.
    asyncio.run(
        main(), loop_factory=asyncio.SelectorEventLoop if os.name == "nt" else None
    )
