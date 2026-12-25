"""
image_converter.py
------------------
Converts an uploaded image to ASCII art (text, PNG, or JPG).
"""

from __future__ import annotations

import io
import os

import cv2
import numpy as np
from PIL import Image

from converters.ascii_engine import (
    CHAR_SETS,
    DEFAULT_CELL_H,
    DEFAULT_CELL_W,
    DEFAULT_FONT_SIZE,
    image_to_ascii_text,
    render_ascii_to_image,
)


def _hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    hex_color = hex_color.lstrip("#")
    r = int(hex_color[0:2], 16)
    g = int(hex_color[2:4], 16)
    b = int(hex_color[4:6], 16)
    return (r, g, b)


def convert_image(
    input_path: str,
    output_path: str,
    output_format: str = "png",   # "png" | "jpg" | "txt"
    cols: int = 120,
    char_set: str = "classic",
    custom_chars: str = "",
    colored: bool = False,
    fg_hex: str = "#F0F0F0",
    bg_hex: str = "#050505",
    font_size: int = DEFAULT_FONT_SIZE,
) -> dict:
    """
    Convert input_path to ASCII art and write the result to output_path.
    Returns metadata dict.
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

    # Load image
    img_bgr = cv2.imread(input_path)
    if img_bgr is None:
        raise ValueError(f"Cannot read image: {input_path}")

    # Convert to ASCII grid
    lines, color_grid = image_to_ascii_text(img_bgr, cols, ascii_chars, colored)

    if output_format == "txt":
        with open(output_path, "w", encoding="utf-8") as f:
            f.write("\n".join(lines))
        char_w = max(len(l) for l in lines) if lines else 0
        return {
            "rows": len(lines),
            "cols": char_w,
            "output_format": "txt",
            "output_path": output_path,
        }

    # Render to image
    pil_img = render_ascii_to_image(
        lines, color_grid, fg_color=fg_color, bg_color=bg_color, font_size=font_size
    )

    ext = output_format.lower()
    if ext in ("jpg", "jpeg"):
        pil_img.save(output_path, "JPEG", quality=92)
    else:
        pil_img.save(output_path, "PNG")

    return {
        "rows": len(lines),
        "cols": max(len(l) for l in lines) if lines else 0,
        "output_format": output_format,
        "output_path": output_path,
        "image_width": pil_img.width,
        "image_height": pil_img.height,
    }


def convert_image_preview(
    input_path: str,
    cols: int = 100,
    char_set: str = "classic",
    custom_chars: str = "",
    colored: bool = False,
    fg_hex: str = "#F0F0F0",
    bg_hex: str = "#050505",
    font_size: int = DEFAULT_FONT_SIZE,
) -> bytes:
    """
    Quick conversion — returns PNG bytes for inline preview.
    """
    if char_set == "custom" and custom_chars:
        ascii_chars = custom_chars
    else:
        ascii_chars = CHAR_SETS.get(char_set, CHAR_SETS["classic"])
    if not ascii_chars:
        ascii_chars = CHAR_SETS["classic"]

    fg_color = _hex_to_rgb(fg_hex)
    bg_color = _hex_to_rgb(bg_hex)

    img_bgr = cv2.imread(input_path)
    if img_bgr is None:
        raise ValueError(f"Cannot read image: {input_path}")

    lines, color_grid = image_to_ascii_text(img_bgr, cols, ascii_chars, colored)
    pil_img = render_ascii_to_image(
        lines, color_grid, fg_color=fg_color, bg_color=bg_color, font_size=font_size
    )

    buf = io.BytesIO()
    pil_img.save(buf, "PNG")
    buf.seek(0)
    return buf.read()
