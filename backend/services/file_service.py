"""
file_service.py
---------------
Handles safe file storage, validation, and cleanup.
"""

from __future__ import annotations

import os
import time
import uuid
from pathlib import Path

ALLOWED_IMAGE_TYPES = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}
ALLOWED_VIDEO_TYPES = {".mp4", ".mov", ".avi", ".mkv", ".webm"}
MAX_IMAGE_SIZE = 50 * 1024 * 1024    # 50 MB
MAX_VIDEO_SIZE = 2 * 1024 * 1024 * 1024  # 2 GB

# Paths are set at startup from main.py
_uploads_dir: Path | None = None
_outputs_dir: Path | None = None


def init_dirs(uploads_dir: str, outputs_dir: str) -> None:
    global _uploads_dir, _outputs_dir
    _uploads_dir = Path(uploads_dir)
    _outputs_dir = Path(outputs_dir)
    _uploads_dir.mkdir(parents=True, exist_ok=True)
    _outputs_dir.mkdir(parents=True, exist_ok=True)


def get_uploads_dir() -> Path:
    if _uploads_dir is None:
        raise RuntimeError("file_service not initialised")
    return _uploads_dir


def get_outputs_dir() -> Path:
    if _outputs_dir is None:
        raise RuntimeError("file_service not initialised")
    return _outputs_dir


def safe_filename(original: str) -> tuple[str, str]:
    """Returns (safe_name, extension) with a UUID prefix to prevent collisions."""
    ext = Path(original).suffix.lower()
    safe = f"{uuid.uuid4().hex}{ext}"
    return safe, ext


def validate_upload(original_filename: str, file_size: int, media_type: str) -> None:
    ext = Path(original_filename).suffix.lower()
    if media_type == "image":
        if ext not in ALLOWED_IMAGE_TYPES:
            raise ValueError(f"Unsupported image format: {ext}")
        if file_size > MAX_IMAGE_SIZE:
            raise ValueError(f"Image exceeds 50 MB limit.")
    elif media_type == "video":
        if ext not in ALLOWED_VIDEO_TYPES:
            raise ValueError(f"Unsupported video format: {ext}")
        if file_size > MAX_VIDEO_SIZE:
            raise ValueError(f"Video exceeds 2 GB limit.")
    else:
        raise ValueError(f"Unknown media_type: {media_type}")


def cleanup_old_files(max_age_seconds: int = 3600) -> int:
    """Delete output and upload files older than max_age_seconds."""
    cutoff = time.time() - max_age_seconds
    removed = 0
    for directory in [_uploads_dir, _outputs_dir]:
        if directory is None:
            continue
        for f in directory.iterdir():
            if f.is_file() and f.stat().st_mtime < cutoff:
                try:
                    f.unlink()
                    removed += 1
                except OSError:
                    pass
    return removed
