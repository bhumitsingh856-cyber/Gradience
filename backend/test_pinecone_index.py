from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from services.pinecone_index import ensure_index


def test_provision_and_reuse():
    client = Mock()
    client.has_index.side_effect = [False, True]
    client.describe_index.return_value = SimpleNamespace(
        dimension=768, metric="cosine", vector_type="dense", status={"ready": True}
    )
    for _ in range(2):
        assert ensure_index(client, "gradience") is client.describe_index.return_value
    client.create_index.assert_called_once()
    args = client.create_index.call_args.kwargs
    assert (args["name"], args["dimension"], args["metric"]) == (
        "gradience",
        768,
        "cosine",
    )


def test_reject_incompatible_or_pending():
    client = Mock()
    client.has_index.return_value = True
    index = client.describe_index.return_value = SimpleNamespace(
        dimension=512, metric="cosine", vector_type="dense", status={"ready": False}
    )
    with pytest.raises(ValueError):
        ensure_index(client, "gradience")
    index.dimension = 768
    with pytest.raises(RuntimeError):
        ensure_index(client, "gradience")
    client.create_index.assert_not_called()
    client.delete_index.assert_not_called()
