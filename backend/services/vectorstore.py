import os
from functools import lru_cache

from langchain_pinecone import PineconeVectorStore

from services.embeddings import embeddings


@lru_cache
def store():
    return PineconeVectorStore(
        index_name=os.environ["PINECONE_INDEX"],
        embedding=embeddings(),
        namespace="gradience-bge-v2",
    )
