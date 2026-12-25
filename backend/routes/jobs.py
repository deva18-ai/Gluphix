"""
jobs.py
-------
GET /api/jobs/{job_id}       — poll job status and progress
GET /api/download/{job_id}   — download the completed output file
"""

from __future__ import annotations

import os

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse

from jobs.job_store import JobStatus, job_store

router = APIRouter()


@router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    job = job_store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    return JSONResponse(job.to_dict())


@router.get("/download/{job_id}")
async def download_file(
    job_id: str,
    inline: int = 0,   # ?inline=1 → browser display; 0 → attachment download
    stream: int = 0,   # ?stream=1 → video inline streaming
):
    job = job_store.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    if job.status != JobStatus.COMPLETED:
        raise HTTPException(status_code=409, detail=f"Job is not completed (status: {job.status}).")
    if not job.output_path or not os.path.exists(job.output_path):
        raise HTTPException(status_code=404, detail="Output file not found.")

    ext = os.path.splitext(job.output_path)[1].lower()
    mime_map = {
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".txt": "text/plain",
        ".mp4": "video/mp4",
        ".gif": "image/gif",
    }
    media_type = mime_map.get(ext, "application/octet-stream")
    original_name = job.metadata.get("original_filename", f"output{ext}")
    stem = os.path.splitext(original_name)[0]
    download_name = f"{stem}_ascii{ext}"

    return FileResponse(
        path=job.output_path,
        media_type=media_type,
        filename=download_name if not (inline or stream) else None,
        headers={} if (inline or stream) else {},
    )
