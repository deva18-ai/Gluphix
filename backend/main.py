"""
main.py
-------
ASCII Studio  —  FastAPI application entry point.

Start with:
    uvicorn main:app --reload --port 8000
"""

from __future__ import annotations

import os
import threading
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from jobs.job_store import job_store
from routes import convert, jobs, upload
from services.file_service import cleanup_old_files, init_dirs

# ---------------------------------------------------------------------------
# Directory setup
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).parent.parent  # ascii-studio/
UPLOADS_DIR = str(BASE_DIR / "uploads")
OUTPUTS_DIR = str(BASE_DIR / "outputs")

init_dirs(UPLOADS_DIR, OUTPUTS_DIR)


# ---------------------------------------------------------------------------
# Background cleanup task
# ---------------------------------------------------------------------------

def _cleanup_loop(interval: int = 1800):
    """Runs every `interval` seconds and prunes old files + jobs."""
    while True:
        time.sleep(interval)
        try:
            files_removed = cleanup_old_files(max_age_seconds=3600)
            jobs_removed = job_store.cleanup_old(max_age_seconds=3600)
            if files_removed or jobs_removed:
                print(f"[cleanup] Removed {files_removed} files, {jobs_removed} jobs.")
        except Exception as e:
            print(f"[cleanup] Error: {e}")


_cleanup_thread = threading.Thread(target=_cleanup_loop, daemon=True)
_cleanup_thread.start()


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="ASCII Studio API",
    version="1.0.0",
    lifespan=lifespan,
)

# Allow the React dev server and production build to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
app.include_router(upload.router, prefix="/api")
app.include_router(convert.router, prefix="/api")
app.include_router(jobs.router, prefix="/api")


@app.get("/api/health")
async def health():
    return JSONResponse({"status": "ok", "service": "ASCII Studio API"})


@app.get("/")
async def root():
    return JSONResponse({"message": "ASCII Studio API — visit /docs for the interactive API."})
