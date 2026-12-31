"""Provision the tutor's vector index without uploading any content."""

import os

from dotenv import set_key
from pinecone import Pinecone, ServerlessSpec
from pinecone.exceptions import PineconeException

from config.settings import ROOT


def ensure_index(client, name, cloud="aws", region="us-east-1"):
    if not client.has_index(name):
        client.create_index(
            name=name,
            dimension=768,
            metric="cosine",
            vector_type="dense",
            spec=ServerlessSpec(cloud=cloud, region=region),
            timeout=120,
        )
    index = client.describe_index(name)
    if (index.dimension, index.metric, index.vector_type) != (768, "cosine", "dense"):
        raise ValueError("Incompatible index. Choose a new PINECONE_INDEX name.")
    if not index.status["ready"]:
        raise RuntimeError("Index still provisioning. Rerun to check readiness.")
    return index


def main():
    if not os.getenv("PINECONE_API_KEY"):
        raise SystemExit("Set PINECONE_API_KEY in backend/.env first.")
    configured = os.getenv("PINECONE_INDEX", "").strip()
    name = configured or "gradience"
    try:
        index = ensure_index(
            Pinecone(),
            name,
            os.getenv("PINECONE_CLOUD") or "aws",
            os.getenv("PINECONE_REGION") or "us-east-1",
        )
    except (ValueError, RuntimeError) as exc:
        raise SystemExit(str(exc)) from None
    except PineconeException as exc:
        status = getattr(exc, "status", None)
        raise SystemExit(
            f"Pinecone request failed ({type(exc).__name__}, status {status})."
        ) from None
    print(f"Ready: {index.name}, {index.dimension} dimensions, {index.metric}")
    if not configured and (ROOT / ".env").is_file():
        set_key(ROOT / ".env", "PINECONE_INDEX", name, quote_mode="never")


if __name__ == "__main__":
    main()
