"""All inference is through the native Workers AI REST endpoint."""

import os
from functools import lru_cache

from langchain_cloudflare.chat_models import ChatCloudflareWorkersAI

DEFAULT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast"


@lru_cache
def model():
    return ChatCloudflareWorkersAI(
        model=os.getenv("CLOUDFLARE_MODEL") or DEFAULT_MODEL,
        endpoint_format="workers_ai",
        temperature=0.15,
        max_tokens=950,
        request_timeout=35,
    )
