FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim
WORKDIR /srv/apps/api
COPY apps/api/pyproject.toml apps/api/uv.lock ./
RUN uv sync --frozen --no-dev
COPY apps/api/*.py ./
COPY content /srv/content
ENV PATH="/srv/apps/api/.venv/bin:$PATH" OPENBLAS_NUM_THREADS=1
USER 65534
CMD ["sh","-c","exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]