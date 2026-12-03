"""Detect rectangular photo boxes (portraits/figures) across all extracted PDF pages."""
from __future__ import annotations

import json
from pathlib import Path
import numpy as np
from PIL import Image


def detect_photo_boxes(img_path: Path) -> list[dict[str, int]]:
    """Detect rectangular non-white photo regions on a scanned book page."""
    img = Image.open(img_path).convert("L")
    arr = np.asarray(img, dtype=np.uint8)
    h, w = arr.shape

    # Exclude thin running headers/footers (top 9% and bottom 6%)
    y_top = int(h * 0.09)
    y_bot = int(h * 0.94)
    x_left = int(w * 0.05)
    x_right = int(w * 0.95)
    roi = arr[y_top:y_bot, x_left:x_right]

    # Photos are dense grayscale regions (pixels < 235). Text is sparse; photos have large solid dark/gray blocks.
    dark = (roi < 232).astype(np.uint8)

    # Downsample by 4x4 block density to merge internal photo texture and ignore sparse text lines
    bh, bw = dark.shape[0] // 4, dark.shape[1] // 4
    trimmed = dark[: bh * 4, : bw * 4]
    blocks = trimmed.reshape(bh, 4, bw, 4).mean(axis=(1, 3))

    # A 4x4 cell belongs to a photo if > 45% of its pixels are non-white; dilate slightly via box filter
    mask = (blocks > 0.35).astype(np.uint8)

    # Simple 2D morphological closing/dilation (radius 2 in block space = 8px) to bridge minor light highlights inside faces
    padded = np.pad(mask, 2, mode="constant")
    closed = np.zeros_like(mask)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            closed |= padded[2 + dy : 2 + dy + bh, 2 + dx : 2 + dx + bw]

    # Connected components via BFS in block coordinates
    visited = np.zeros_like(closed, dtype=bool)
    boxes: list[dict[str, int]] = []
    min_box_w_blocks = 120 // 4   # >= 120px wide
    min_box_h_blocks = 140 // 4   # >= 140px tall

    for sy in range(bh):
        for sx in range(bw):
            if closed[sy, sx] and not visited[sy, sx]:
                stack = [(sy, sx)]
                visited[sy, sx] = True
                min_y = max_y = sy
                min_x = max_x = sx
                area = 0
                while stack:
                    cy, cx = stack.pop()
                    area += 1
                    if cy < min_y: min_y = cy
                    if cy > max_y: max_y = cy
                    if cx < min_x: min_x = cx
                    if cx > max_x: max_x = cx
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < bh and 0 <= nx < bw and closed[ny, nx] and not visited[ny, nx]:
                            visited[ny, nx] = True
                            stack.append((ny, nx))

                bw_c = max_x - min_x + 1
                bh_c = max_y - min_y + 1
                if bw_c >= min_box_w_blocks and bh_c >= min_box_h_blocks:
                    # Check original non-white density inside this bounding box to filter out chapter-title background watermarks or tables
                    px1 = x_left + min_x * 4
                    py1 = y_top + min_y * 4
                    px2 = x_left + (max_x + 1) * 4
                    py2 = y_top + (max_y + 1) * 4
                    sub = arr[py1:py2, px1:px2]
                    fill_ratio = float((sub < 225).mean())
                    if fill_ratio > 0.30:
                        boxes.append({
                            "x": int(px1),
                            "y": int(py1),
                            "w": int(px2 - px1),
                            "h": int(py2 - py1),
                            "fill_ratio": round(fill_ratio, 3),
                        })

    # Sort top-to-bottom, left-to-right (row tolerance 60px)
    boxes.sort(key=lambda b: (b["y"] // 80, b["x"]))
    return boxes


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    pages_dir = root / "tmp_pdf_work" / "pages"
    pages = sorted(pages_dir.glob("page_*.jpg"))
    catalog = []
    total_boxes = 0

    for p in pages:
        pdf_page = int(p.stem.split("_")[1])
        boxes = detect_photo_boxes(p)
        if boxes:
            total_boxes += len(boxes)
            catalog.append({
                "pdf_page": pdf_page,
                "book_page": pdf_page - 31 if pdf_page >= 32 else None,
                "box_count": len(boxes),
                "boxes": boxes,
            })

    out_path = root / "tmp_pdf_work" / "figures_detected.json"
    out_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Detected {total_boxes} photo boxes across {len(catalog)} pages -> {out_path}")


if __name__ == "__main__":
    main()
