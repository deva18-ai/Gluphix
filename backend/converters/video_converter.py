"""
video_converter.py
------------------
Converts an uploaded video to an ASCII-rendered MP4 (with original audio).
Preserves the original make_ascii_video.py algorithms and adds:
  - Coloured mode
  - Scatter-to-image intro
  - Progress reporting via a callback
  - Configurable output dimensions / FPS
"""

from __future__ import annotations

import os
import subprocess
from typing import Callable

import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw

from converters.ascii_engine import (
    CHAR_SETS,
    DEFAULT_CELL_H,
    DEFAULT_CELL_W,
    DEFAULT_FONT_SIZE,
    build_char_assets,
    build_scatter_particles,
    detect_vertical_crop,
    load_mono_font,
    load_video_frames,
)


def _hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def convert_video(
    input_path: str,
    output_path: str,
    cols: int = 135,
    char_set: str = "classic",
    custom_chars: str = "",
    colored: bool = False,
    fg_hex: str = "#F0F0F0",
    bg_hex: str = "#050505",
    font_size: int = DEFAULT_FONT_SIZE,
    out_w: int = 1080,
    out_h: int = 1920,
    target_fps: float | None = None,
    auto_crop: bool = True,
    scatter_intro: bool = True,
    intro_duration: float = 2.5,
    preserve_audio: bool = True,
    progress_callback: Callable[[int, int], None] | None = None,
) -> dict:
    """
    Full video-to-ASCII conversion pipeline.
    progress_callback(current_frame, total_frames) is called periodically.
    Returns metadata dict on completion.
    """
    # Resolve character set
    if char_set == "custom" and custom_chars:
        ascii_chars = custom_chars
    else:
        ascii_chars = CHAR_SETS.get(char_set, CHAR_SETS["classic"])
    if not ascii_chars:
        ascii_chars = CHAR_SETS["classic"]

    fg_color = _hex_to_rgb(fg_hex)
    bg_color = _hex_to_rgb(bg_hex)
    cell_w = DEFAULT_CELL_W
    cell_h = DEFAULT_CELL_H

    # Detect black bars (original algorithm)
    crop_bounds = detect_vertical_crop(input_path, auto_crop)

    # Load all frames (original algorithm)
    ascii_frames, color_frames_raw, rows, src_fps = load_video_frames(
        input_path, cols, crop_bounds, ascii_chars, colored, auto_crop, cell_w, cell_h
    )

    fps = target_fps if (target_fps and 1 <= target_fps <= 60) else src_fps
    total_frames = len(ascii_frames)

    ascii_w = cols * cell_w
    ascii_h = rows * cell_h

    canvas_w = max(out_w, ascii_w)
    canvas_h = max(out_h, ascii_h)
    canvas_w += canvas_w % 2
    canvas_h += canvas_h % 2

    offset_x = (canvas_w - ascii_w) // 2
    offset_y = (canvas_h - ascii_h) // 2

    rgb_tiles, rgba_sprites = build_char_assets(
        ascii_chars, fg_color, bg_color, cell_w, cell_h, font_size
    )

    # Scatter particles for intro
    particles = []
    if scatter_intro and ascii_frames:
        particles = build_scatter_particles(
            ascii_frames[0], rows, cols, canvas_w, canvas_h, offset_x, offset_y, cell_w, cell_h
        )

    # Temporary silent video
    temp_video = output_path.replace(".mp4", "_silent.mp4")

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(temp_video, fourcc, fps, (canvas_w, canvas_h))
    if not writer.isOpened():
        raise RuntimeError("Could not create temporary video writer.")

    intro_frame_count = int(intro_duration * fps) if scatter_intro else 0

    try:
        for frame_idx, grid in enumerate(ascii_frames):
            canvas = Image.new("RGB", (canvas_w, canvas_h), bg_color)

            if scatter_intro and frame_idx < intro_frame_count:
                t = frame_idx / max(1, intro_frame_count)
                ease = 1.0 - (1.0 - t) ** 3
                for sx, sy, tx, ty, char_idx in particles:
                    x = int(sx + (tx - sx) * ease)
                    y = int(sy + (ty - sy) * ease)
                    sprite = rgba_sprites[char_idx]
                    canvas.paste(sprite, (x, y), sprite)
            else:
                if colored and color_frames_raw:
                    color_grid = color_frames_raw[frame_idx]
                    font = load_mono_font(font_size)
                    for r in range(rows):
                        y_pos = offset_y + r * cell_h
                        for c in range(cols):
                            char_idx = int(grid[r, c])
                            if char_idx > 0:
                                r_val, g_val, b_val = color_grid[r, c]
                                tile = Image.new("RGB", (cell_w, cell_h), bg_color)
                                ImageDraw.Draw(tile).text(
                                    (0, 0),
                                    ascii_chars[char_idx],
                                    font=font,
                                    fill=(int(r_val), int(g_val), int(b_val)),
                                )
                                canvas.paste(tile, (offset_x + c * cell_w, y_pos))
                else:
                    for r in range(rows):
                        y_pos = offset_y + r * cell_h
                        row_data = grid[r]
                        for c in range(cols):
                            char_idx = int(row_data[c])
                            if char_idx > 0:
                                canvas.paste(rgb_tiles[char_idx], (offset_x + c * cell_w, y_pos))

            frame_rgb = np.array(canvas)
            frame_bgr = cv2.cvtColor(frame_rgb, cv2.COLOR_RGB2BGR)
            writer.write(frame_bgr)

            if progress_callback and (frame_idx % 30 == 0 or frame_idx + 1 == total_frames):
                progress_callback(frame_idx + 1, total_frames)

    finally:
        writer.release()

    # Merge audio (original FFmpeg command preserved)
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    merge_cmd = [
        ffmpeg_exe, "-y",
        "-i", temp_video,
        "-i", input_path,
        "-map", "0:v:0",
        "-map", "1:a:0?",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-shortest",
        output_path,
    ] if preserve_audio else [
        ffmpeg_exe, "-y",
        "-i", temp_video,
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        output_path,
    ]

    result = subprocess.run(merge_cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg failed: {result.stderr}")

    # Clean up temp
    if os.path.exists(temp_video):
        try:
            os.remove(temp_video)
        except OSError:
            pass

    return {
        "total_frames": total_frames,
        "fps": fps,
        "canvas_w": canvas_w,
        "canvas_h": canvas_h,
        "output_path": output_path,
        "colored": colored,
        "char_set": char_set,
        "cols": cols,
    }
