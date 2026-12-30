import logging
import os

from fastapi import HTTPException, Request

from config.settings import origins

logger = logging.getLogger(__name__)


async def user(request: Request):
    if not request.headers.get("authorization", "").startswith("Bearer "):
        raise HTTPException(401, "Sign in to use AI")
    if not os.getenv("CLERK_SECRET_KEY"):
        raise HTTPException(503, "Clerk not configured")
    from clerk_backend_api import Clerk
    from clerk_backend_api.security.types import AuthenticateRequestOptions

    try:
        auth = await Clerk(
            bearer_auth=os.environ["CLERK_SECRET_KEY"]
        ).authenticate_request_async(
            request,
            AuthenticateRequestOptions(authorized_parties=origins()),
        )
        if (
            auth.is_signed_in
            and auth.payload
            and auth.payload.get("sub")
            and auth.payload.get("azp") in origins()
        ):
            return auth.payload["sub"]
    except Exception as exc:  # noqa: BLE001 - fail closed on verifier errors
        logger.warning("Clerk verification unavailable (%s)", type(exc).__name__)
    raise HTTPException(401, "Invalid session")
