"""
convert.py
----------
POST /api/convert/image
POST /api/convert/video
"""

from __future__ import annotations

import threading
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from converters.image_converter import convert_image
from converters.video_converter import convert_video
from jobs.job_store import JobStatus, job_store
from services.file_service import get_outputs_dir

router = APIRouter()


# ---------------------------------------------------------------------------
# Request models
# ---------------------------------------------------------------------------

class ImageConvertRequest(BaseModel):
    job_id: str
    output_format: str = "png"          # png | jpg | txt
    cols: int = Field(120, ge=20, le=300)
    char_set: str = "classic"
    custom_chars: str = ""
    colored: bool = False
    fg_hex: str = "#F0F0F0"
    bg_hex: str = "#050505"
    font_size: int = Field(12, ge=8, le=24)


class VideoConvertRequest(BaseModel):
    job_id: str
    cols: int = Field(135, ge=40, le=300)
    char_set: str = "classic"
    custom_chars: str = ""
    colored: bool = False
    fg_hex: str = "#F0F0F0"
    bg_hex: str = "#050505"
    font_size: int = Field(12, ge=8, le=24)
    out_w: int = Field(1080, ge=360, le=3840)
    out_h: int = Field(1920, ge=360, le=3840)
    target_fps: float | None = None
    auto_crop: bool = True
    scatter_intro: bool = True
    intro_duration: float = Field(2.5, ge=0.0, le=10.0)
    preserve_audio: bool = True


# ---------------------------------------------------------------------------
# Image conversion  (synchronous — fast enough for single images)
# ---------------------------------------------------------------------------

@router.post("/convert/image")
async def convert_image_endpoint(req: ImageConvertRequest):
    job = job_store.get(req.job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    if job.job_type != "image":
        raise HTTPException(status_code=400, detail="Job is not an image job.")
    if job.status not in (JobStatus.QUEUED, JobStatus.UPLOADED):
        raise HTTPException(status_code=409, detail=f"Job is already {job.status}.")

    ext_map = {"png": ".png", "jpg": ".jpg", "txt": ".txt"}
    ext = ext_map.get(req.output_format, ".png")
    output_file = get_outputs_dir() / f"{req.job_id}{ext}"

    job_store.update(req.job_id, status=JobStatus.PROCESSING, progress=0)

    try:
        meta = convert_image(
            input_path=job.input_path,
            output_path=str(output_file),
            output_format=req.output_format,
            cols=req.cols,
            char_set=req.char_set,
            custom_chars=req.custom_chars,
            colored=req.colored,
            fg_hex=req.fg_hex,
            bg_hex=req.bg_hex,
            font_size=req.font_size,
        )
        job_store.update(
            req.job_id,
            status=JobStatus.COMPLETED,
            progress=100,
            output_path=str(output_file),
            output_format=req.output_format,
            metadata={**job.metadata, **meta},
        )
        return JSONResponse(
            {
                "job_id": req.job_id,
                "status": "completed",
                "output_format": req.output_format,
                **meta,
            }
        )
    except Exception as e:
        job_store.update(req.job_id, status=JobStatus.FAILED, error=str(e))
        raise HTTPException(status_code=500, detail=str(e))


# ---------------------------------------------------------------------------
# Video conversion  (runs in a background thread)
# ---------------------------------------------------------------------------

def _run_video_conversion(job_id: str, req: VideoConvertRequest, output_path: str):
    """Background worker; updates job_store as frames are processed."""
    job = job_store.get(job_id)
    if job is None:
        return

    def on_progress(current: int, total: int):
        pct = int(current / max(total, 1) * 100)
        job_store.update(
            job_id,
            current_frame=current,
            total_frames=total,
            progress=pct,
        )

    try:
        meta = convert_video(
            input_path=job.input_path,
            output_path=output_path,
            cols=req.cols,
            char_set=req.char_set,
            custom_chars=req.custom_chars,
            colored=req.colored,
            fg_hex=req.fg_hex,
            bg_hex=req.bg_hex,
            font_size=req.font_size,
            out_w=req.out_w,
            out_h=req.out_h,
            target_fps=req.target_fps,
            auto_crop=req.auto_crop,
            scatter_intro=req.scatter_intro,
            intro_duration=req.intro_duration,
            preserve_audio=req.preserve_audio,
            progress_callback=on_progress,
        )
        job_store.update(
            job_id,
            status=JobStatus.COMPLETED,
            progress=100,
            output_path=output_path,
            output_format="mp4",
            metadata={**job.metadata, **meta},
        )
    except Exception as e:
        job_store.update(job_id, status=JobStatus.FAILED, error=str(e))


@router.post("/convert/video")
async def convert_video_endpoint(req: VideoConvertRequest):
    job = job_store.get(req.job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    if job.job_type != "video":
        raise HTTPException(status_code=400, detail="Job is not a video job.")
    if job.status not in (JobStatus.QUEUED, JobStatus.UPLOADED):
        raise HTTPException(status_code=409, detail=f"Job is already {job.status}.")

    output_path = str(get_outputs_dir() / f"{req.job_id}.mp4")
    job_store.update(req.job_id, status=JobStatus.PROCESSING, progress=0)

    t = threading.Thread(
        target=_run_video_conversion,
        args=(req.job_id, req, output_path),
        daemon=True,
    )
    t.start()

    return JSONResponse(
        {"job_id": req.job_id, "status": "processing", "message": "Video conversion started."}
    )
