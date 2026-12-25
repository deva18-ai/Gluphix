"""
ascii_engine.py
---------------
Core ASCII conversion engine extracted and generalised from the original
make_ascii_video.py / live_ascii_window.py by Adarsh Raj.

All original algorithms are preserved verbatim where possible; this file
only wraps them so they can be called from API handlers with arbitrary
inputs rather than the hardcoded VIDEO_PATH constant.
"""

from __future__ import annotations

import os
import random
from typing import Generator

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Character sets
# ---------------------------------------------------------------------------
CHAR_SETS = {
    "classic":      " .:-=+*#%@",
    "high_density": " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
    "low_density":  " .:+#@",
    "blocks":       " ░▒▓█",
    "minimal":      " .-+#",
    "letters":      " .:;=!?ABCDEFGHIJKLMNOPQRSTUVWXYZ@",
    "numbers":      " 123456789@",
    "custom":       "",   # filled in at call-time
}

# Default render parameters
DEFAULT_CELL_W = 8
DEFAULT_CELL_H = 12
DEFAULT_FONT_SIZE = 12

# ---------------------------------------------------------------------------
# Font loading  (original logic preserved)
# ---------------------------------------------------------------------------

def load_mono_font(size: int = DEFAULT_FONT_SIZE) -> ImageFont.FreeTypeFont:
    candidates = [
        r"C:\Windows\Fonts\consolab.ttf",
        r"C:\Windows\Fonts\consola.ttf",
        r"C:\Windows\Fonts\courbd.ttf",
        r"C:\Windows\Fonts\cour.ttf",
        "/System/Library/Fonts/Menlo.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


# ---------------------------------------------------------------------------
# Glyph bank  (vectorised version from live_ascii_window.py)
# ---------------------------------------------------------------------------

def build_glyph_bank(
    ascii_chars: str,
    fg_color: tuple[int, int, int],
    bg_color: tuple[int, int, int],
    cell_w: int = DEFAULT_CELL_W,
    cell_h: int = DEFAULT_CELL_H,
    font_size: int = DEFAULT_FONT_SIZE,
) -> np.ndarray:
    """Returns (N, cell_h, cell_w, 3) uint8 RGB array."""
    font = load_mono_font(font_size)
    tiles = []
    for ch in ascii_chars:
        tile = Image.new("RGB", (cell_w, cell_h), bg_color)
        ImageDraw.Draw(tile).text((0, 0), ch, font=font, fill=fg_color)
        tiles.append(np.array(tile, dtype=np.uint8))
    return np.stack(tiles, axis=0)


def build_char_assets(
    ascii_chars: str,
    fg_color: tuple[int, int, int] = (240, 240, 240),
    bg_color: tuple[int, int, int] = (5, 5, 5),
    cell_w: int = DEFAULT_CELL_W,
    cell_h: int = DEFAULT_CELL_H,
    font_size: int = DEFAULT_FONT_SIZE,
) -> tuple[list[Image.Image], list[Image.Image]]:
    """Returns (rgb_tiles, rgba_sprites) for frame rendering / scatter intro."""
    font = load_mono_font(font_size)
    rgb_tiles: list[Image.Image] = []
    rgba_sprites: list[Image.Image] = []
    for ch in ascii_chars:
        tile = Image.new("RGB", (cell_w, cell_h), bg_color)
        ImageDraw.Draw(tile).text((0, 0), ch, font=font, fill=fg_color)
        rgb_tiles.append(tile)

        sprite = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
        ImageDraw.Draw(sprite).text((0, 0), ch, font=font, fill=(fg_color[0], fg_color[1], fg_color[2], 255))
        rgba_sprites.append(sprite)
    return rgb_tiles, rgba_sprites


# ---------------------------------------------------------------------------
# Black-bar crop detection  (original logic preserved)
# ---------------------------------------------------------------------------

def detect_vertical_crop(path: str, auto_crop: bool = True) -> tuple[int, int]:
    if not auto_crop:
        return (0, 0)

    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise ValueError(f"Cannot open video: {path}")

    row_max = None
    idx = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if idx % 15 == 0:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            row_mean = gray.mean(axis=1)
            row_max = row_mean if row_max is None else np.maximum(row_max, row_mean)
        idx += 1
    cap.release()

    if row_max is None:
        raise ValueError("No frames found in video.")

    active = np.where(row_max > 15)[0]
    if len(active) < 50:
        return 0, len(row_max)
    return int(active[0]), int(active[-1]) + 1


# ---------------------------------------------------------------------------
# Video frame loading  (original logic preserved + colour support)
# ---------------------------------------------------------------------------

def load_video_frames(
    path: str,
    cols: int,
    crop_bounds: tuple[int, int],
    ascii_chars: str,
    colored: bool = False,
    auto_crop: bool = True,
    cell_w: int = DEFAULT_CELL_W,
    cell_h: int = DEFAULT_CELL_H,
) -> tuple[list, list[np.ndarray], int, float]:
    """
    Returns (ascii_index_frames, color_frames, rows, src_fps).
    ascii_index_frames: list of (rows, cols) int32 arrays mapping pixels to char indices.
    color_frames:       list of (rows, cols, 3) uint8 RGB arrays (only populated when colored=True).
    """
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise ValueError(f"Cannot open video: {path}")

    src_fps = cap.get(cv2.CAP_PROP_FPS)
    if not src_fps or src_fps <= 0:
        src_fps = 30.0

    y1, y2 = crop_bounds
    raw_frames: list[np.ndarray] = []
    color_frames_raw: list[np.ndarray] = []
    rows: int | None = None

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        if auto_crop and y2 > 0:
            gray = gray[y1:y2, :]

        if rows is None:
            h, w = gray.shape
            aspect_ratio = h / w
            rows = max(1, int(aspect_ratio * cols * (cell_w / cell_h)))

        small = cv2.resize(gray, (cols, rows), interpolation=cv2.INTER_AREA)
        raw_frames.append(small.astype(np.float32))

        if colored:
            color_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            if auto_crop and y2 > 0:
                color_frame = color_frame[y1:y2, :]
            color_small = cv2.resize(color_frame, (cols, rows), interpolation=cv2.INTER_AREA)
            color_frames_raw.append(color_small)

    cap.release()

    if not raw_frames:
        raise ValueError("No valid frames found in video.")

    # Global contrast normalisation (original algorithm — prevents flicker)
    stack = np.stack(raw_frames, axis=0)
    lo, hi = np.percentile(stack, 5), np.percentile(stack, 95)
    if hi - lo < 1e-5:
        hi = lo + 1.0

    num_chars = len(ascii_chars) - 1
    ascii_frames: list[np.ndarray] = []
    for frame in raw_frames:
        normalized = np.clip((frame - lo) / (hi - lo), 0.0, 1.0)
        ascii_frames.append((normalized * num_chars).astype(np.int32))

    return ascii_frames, color_frames_raw, int(rows), float(src_fps)


# ---------------------------------------------------------------------------
# Single-image ASCII conversion
# ---------------------------------------------------------------------------

def image_to_ascii_text(
    img: np.ndarray,
    cols: int,
    ascii_chars: str,
    colored: bool = False,
) -> tuple[list[str], list[list[tuple[int, int, int]]] | None]:
    """
    Convert a BGR image (numpy array) to ASCII text.
    Returns (lines, color_grid).
    color_grid is a list-of-lists of (r,g,b) tuples when colored=True, else None.
    """
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape
    cell_w = max(1, w // cols)
    cell_h = max(1, int(cell_w * 1.5))
    rows = max(1, h // cell_h)
    small = cv2.resize(gray, (cols, rows), interpolation=cv2.INTER_AREA)

    lo, hi = float(small.min()), float(small.max())
    if hi - lo < 1:
        hi = lo + 1.0
    num_chars = len(ascii_chars) - 1
    normalized = np.clip((small.astype(np.float32) - lo) / (hi - lo), 0.0, 1.0)
    indices = (normalized * num_chars).astype(np.int32)

    lines = []
    for row in indices:
        lines.append("".join(ascii_chars[i] for i in row))

    color_grid = None
    if colored:
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        color_small = cv2.resize(rgb, (cols, rows), interpolation=cv2.INTER_AREA)
        color_grid = []
        for r in range(rows):
            row_colors = []
            for c in range(cols):
                pixel = color_small[r, c]
                row_colors.append((int(pixel[0]), int(pixel[1]), int(pixel[2])))
            color_grid.append(row_colors)

    return lines, color_grid


def render_ascii_to_image(
    lines: list[str],
    color_grid: list[list[tuple[int, int, int]]] | None,
    fg_color: tuple[int, int, int] = (240, 240, 240),
    bg_color: tuple[int, int, int] = (5, 5, 5),
    font_size: int = DEFAULT_FONT_SIZE,
    cell_w: int = DEFAULT_CELL_W,
    cell_h: int = DEFAULT_CELL_H,
) -> Image.Image:
    """Render ASCII text lines into a PIL Image."""
    rows = len(lines)
    cols = max(len(l) for l in lines) if lines else 1
    img_w = cols * cell_w
    img_h = rows * cell_h
    canvas = Image.new("RGB", (img_w, img_h), bg_color)
    draw = ImageDraw.Draw(canvas)
    font = load_mono_font(font_size)

    for r, line in enumerate(lines):
        y = r * cell_h
        for c, ch in enumerate(line):
            x = c * cell_w
            color = color_grid[r][c] if color_grid else fg_color
            draw.text((x, y), ch, font=font, fill=color)

    return canvas


# ---------------------------------------------------------------------------
# Scatter-to-image particle builder (used by video and image effects)
# ---------------------------------------------------------------------------

def build_scatter_particles(
    first_ascii_frame: np.ndarray,
    rows: int,
    cols: int,
    canvas_w: int,
    canvas_h: int,
    offset_x: int,
    offset_y: int,
    cell_w: int = DEFAULT_CELL_W,
    cell_h: int = DEFAULT_CELL_H,
) -> list[tuple[int, int, int, int, int]]:
    """Returns list of (sx, sy, tx, ty, char_idx) particle tuples."""
    particles = []
    for r in range(rows):
        for c in range(cols):
            char_idx = int(first_ascii_frame[r, c])
            if char_idx == 0:
                continue
            tx = offset_x + c * cell_w
            ty = offset_y + r * cell_h
            sx = random.randint(-50, canvas_w + 50)
            sy = random.randint(-50, canvas_h + 50)
            particles.append((sx, sy, tx, ty, char_idx))
    return particles
