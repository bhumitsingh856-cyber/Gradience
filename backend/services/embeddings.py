from langchain_cloudflare.embeddings import CloudflareWorkersAIEmbeddings


def embeddings():
    return CloudflareWorkersAIEmbeddings(model_name="@cf/baai/bge-base-en-v1.5")
