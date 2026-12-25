"""
job_store.py
------------
In-memory job registry with thread-safe access.
Tracks upload → queued → processing → completed / failed lifecycle.
"""

from __future__ import annotations

import threading
import time
import uuid
from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class JobStatus(str, Enum):
    UPLOADED = "uploaded"
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class Job:
    job_id: str
    job_type: str           # "image" | "video"
    status: JobStatus = JobStatus.UPLOADED
    progress: int = 0       # 0–100
    total_frames: int = 0
    current_frame: int = 0
    input_path: str = ""
    output_path: str = ""
    output_format: str = ""
    error: str = ""
    metadata: dict[str, Any] = field(default_factory=dict)
    created_at: float = field(default_factory=time.time)
    updated_at: float = field(default_factory=time.time)

    def to_dict(self) -> dict:
        return {
            "job_id": self.job_id,
            "job_type": self.job_type,
            "status": self.status,
            "progress": self.progress,
            "total_frames": self.total_frames,
            "current_frame": self.current_frame,
            "output_format": self.output_format,
            "error": self.error,
            "metadata": self.metadata,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }


class JobStore:
    def __init__(self) -> None:
        self._jobs: dict[str, Job] = {}
        self._lock = threading.Lock()

    def create(self, job_type: str) -> Job:
        job_id = str(uuid.uuid4())
        job = Job(job_id=job_id, job_type=job_type)
        with self._lock:
            self._jobs[job_id] = job
        return job

    def get(self, job_id: str) -> Job | None:
        with self._lock:
            return self._jobs.get(job_id)

    def update(self, job_id: str, **kwargs) -> Job | None:
        with self._lock:
            job = self._jobs.get(job_id)
            if job is None:
                return None
            for k, v in kwargs.items():
                setattr(job, k, v)
            job.updated_at = time.time()
            return job

    def all_jobs(self) -> list[Job]:
        with self._lock:
            return list(self._jobs.values())

    def cleanup_old(self, max_age_seconds: int = 3600) -> int:
        """Remove jobs older than max_age_seconds. Returns count removed."""
        cutoff = time.time() - max_age_seconds
        to_remove = []
        with self._lock:
            for job_id, job in self._jobs.items():
                if job.created_at < cutoff and job.status in (
                    JobStatus.COMPLETED, JobStatus.FAILED
                ):
                    to_remove.append(job_id)
            for job_id in to_remove:
                del self._jobs[job_id]
        return len(to_remove)


# Singleton
job_store = JobStore()
