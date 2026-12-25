"""Upload route — POST /api/upload"""

from __future__ import annotations

import shutil

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from jobs.job_store import JobStatus, job_store
from services.file_service import get_uploads_dir, safe_filename, validate_upload

router = APIRouter()


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    media_type: str = Form(...),  # "image" | "video"
):
    """
    Accepts an image or video upload.
    Returns job_id, original filename, and the stored filename.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided.")

    # Read into memory to get size (chunked for large videos)
    uploads_dir = get_uploads_dir()
    safe_name, ext = safe_filename(file.filename)
    dest = uploads_dir / safe_name

    try:
        with dest.open("wb") as out:
            shutil.copyfileobj(file.file, out)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not save file: {e}")

    file_size = dest.stat().st_size

    try:
        validate_upload(file.filename, file_size, media_type)
    except ValueError as e:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=str(e))

    job = job_store.create(job_type=media_type)
    job_store.update(
        job.job_id,
        input_path=str(dest),
        status=JobStatus.QUEUED,
        metadata={"original_filename": file.filename, "file_size": file_size},
    )

    return JSONResponse(
        {
            "job_id": job.job_id,
            "original_filename": file.filename,
            "stored_filename": safe_name,
            "media_type": media_type,
            "file_size": file_size,
        }
    )
