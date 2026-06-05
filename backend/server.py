"""
Thin reverse proxy: 0.0.0.0:8001/api/*  ->  http://localhost:3000/api/*

The portfolio's business logic now lives entirely inside the Next.js app
under /app/frontend (App Router API routes). Kubernetes ingress still
sends every '/api/*' request to port 8001, so this FastAPI app simply
streams those requests through to the Next.js server on port 3000.
"""
from __future__ import annotations

import logging
import os

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, StreamingResponse

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("api-proxy")

UPSTREAM = os.environ.get("NEXT_UPSTREAM", "http://localhost:3000")
PROXY_TIMEOUT = float(os.environ.get("PROXY_TIMEOUT", "60"))

# Hop-by-hop headers per RFC 7230 — must not be forwarded
HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailers", "transfer-encoding", "upgrade", "host", "content-length",
}

app = FastAPI(title="Yash Bakarania Portfolio — API Proxy", docs_url=None, redoc_url=None)


@app.get("/")
async def root():
    return {"service": "api-proxy", "upstream": UPSTREAM}


@app.api_route(
    "/api/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
)
async def proxy(path: str, request: Request):
    target_url = f"{UPSTREAM}/api/{path}"

    # Forward request headers (minus hop-by-hop)
    fwd_headers = {k: v for k, v in request.headers.items() if k.lower() not in HOP_BY_HOP}
    fwd_headers["host"] = "localhost:3000"

    body = await request.body()

    client = httpx.AsyncClient(timeout=PROXY_TIMEOUT, follow_redirects=False)
    upstream_req = client.build_request(
        method=request.method,
        url=target_url,
        params=request.query_params,
        headers=fwd_headers,
        content=body if body else None,
    )

    try:
        upstream_res = await client.send(upstream_req, stream=True)
    except httpx.RequestError as exc:
        await client.aclose()
        logger.error("Upstream connection failed: %s", exc)
        return JSONResponse(
            {"detail": "Upstream service unavailable"}, status_code=502,
        )
    except Exception:  # any other unexpected failure during send
        await client.aclose()
        logger.exception("Unexpected proxy error")
        return JSONResponse(
            {"detail": "Proxy error"}, status_code=502,
        )

    # Strip hop-by-hop response headers
    resp_headers = {
        k: v for k, v in upstream_res.headers.items() if k.lower() not in HOP_BY_HOP
    }

    async def stream_and_close():
        try:
            async for chunk in upstream_res.aiter_raw():
                yield chunk
        finally:
            await upstream_res.aclose()
            await client.aclose()

    return StreamingResponse(
        stream_and_close(),
        status_code=upstream_res.status_code,
        headers=resp_headers,
        media_type=upstream_res.headers.get("content-type"),
    )
