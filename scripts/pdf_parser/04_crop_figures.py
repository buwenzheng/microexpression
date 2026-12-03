"""Crop all individual facial photos from extracted PDF pages, split merged side-by-side panels,
and export Appendix 2 (54 cards) & Appendix 4 (puzzle strips) + chapter figure crops as WebP.
"""
from __future__ import annotations

import json
from pathlib import Path
import numpy as np
from PIL import Image


def split_horizontal_gutters(arr_gray: np.ndarray, x1: int, y1: int, x2: int, y2: int) -> list[tuple[int, int, int, int]]:
    """Split a wide box along clear vertical whitespace gutters if multiple portraits sit side by side."""
    w = x2 - x1
    if w < 490:
        return [(x1, y1, x2, y2)]

    sub = arr_gray[y1:y2, x1:x2]
    # Real white gutters between portraits are >= 96% pure white (>=243) from top to bottom
    col_white = (sub >= 243).mean(axis=0) > 0.96

    cuts: list[int] = []
    in_run = False
    run_start = 0
    for c in range(len(col_white)):
        if col_white[c] and not in_run:
            in_run = True
            run_start = c
        elif not col_white[c] and in_run:
            in_run = False
            if c - run_start >= 6 and run_start > 190 and c < w - 190:
                cuts.append((run_start + c) // 2)
    if not cuts:
        return [(x1, y1, x2, y2)]

    filtered: list[int] = []
    for c in cuts:
        if not filtered or c - filtered[-1] >= 200:
            filtered.append(c)

    bounds = [0] + filtered + [w]
    out: list[tuple[int, int, int, int]] = []
    for a, b in zip(bounds[:-1], bounds[1:]):
        if b - a >= 180:
            piece = sub[:, a:b]
            non_white_cols = np.where((piece < 232).mean(axis=0) > 0.05)[0]
            if len(non_white_cols) > 0:
                lx = x1 + a + int(non_white_cols[0])
                rx = x1 + a + int(non_white_cols[-1]) + 1
                if rx - lx >= 180:
                    out.append((lx, y1, rx, y2))
    return out if out else [(x1, y1, x2, y2)]


def detect_boxes_refined(img_path: Path) -> list[dict[str, int]]:
    arr = np.asarray(Image.open(img_path).convert("L"), dtype=np.uint8)
    h, w = arr.shape
    y_top, y_bot = int(h * 0.09), int(h * 0.94)
    x_left, x_right = int(w * 0.05), int(w * 0.95)
    roi = arr[y_top:y_bot, x_left:x_right]

    dark = (roi < 232).astype(np.uint8)
    bh, bw = dark.shape[0] // 4, dark.shape[1] // 4
    blocks = dark[: bh * 4, : bw * 4].reshape(bh, 4, bw, 4).mean(axis=(1, 3))
    mask = (blocks > 0.35).astype(np.uint8)

    # Vertical closing radius=2 (bridges eyebrow/white teeth), horizontal radius=1 (avoids bridging A|B gutter)
    padded = np.pad(mask, ((2, 2), (1, 1)), mode="constant")
    closed = np.zeros_like(mask)
    for dy in range(-2, 3):
        for dx in range(-1, 2):
            closed |= padded[2 + dy : 2 + dy + bh, 1 + dx : 1 + dx + bw]

    visited = np.zeros_like(closed, dtype=bool)
    raw_boxes: list[tuple[int, int, int, int]] = []
    for sy in range(bh):
        for sx in range(bw):
            if closed[sy, sx] and not visited[sy, sx]:
                stack = [(sy, sx)]
                visited[sy, sx] = True
                miny = maxy = sy
                minx = maxx = sx
                while stack:
                    cy, cx = stack.pop()
                    if cy < miny: miny = cy
                    if cy > maxy: maxy = cy
                    if cx < minx: minx = cx
                    if cx > maxx: maxx = cx
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < bh and 0 <= nx < bw and closed[ny, nx] and not visited[ny, nx]:
                            visited[ny, nx] = True
                            stack.append((ny, nx))
                px1 = x_left + minx * 4
                py1 = y_top + miny * 4
                px2 = x_left + (maxx + 1) * 4
                py2 = y_top + (maxy + 1) * 4
                if (px2 - px1) >= 140 and (py2 - py1) >= 80:
                    sub = arr[py1:py2, px1:px2]
                    if (sub < 225).mean() > 0.30:
                        raw_boxes.extend(split_horizontal_gutters(arr, px1, py1, px2, py2))

    # Refine tight crop around dark content and remove thin scan borders
    final: list[dict[str, int]] = []
    raw_boxes.sort(key=lambda b: (b[1] // 80, b[0]))
    for x1, y1, x2, y2 in raw_boxes:
        final.append({"x": int(x1), "y": int(y1), "w": int(x2 - x1), "h": int(y2 - y1)})
    return final


def export_appendix4(page_286: Path, out_dir: Path) -> None:
    """Slice Appendix 4 (page 286) into Patricia and John A/B/C/D regions."""
    out_dir.mkdir(parents=True, exist_ok=True)
    img = Image.open(page_286).convert("RGB")
    arr = np.asarray(img.convert("L"), dtype=np.uint8)
    boxes = detect_boxes_refined(page_286)
    # Expect 4 faces or 2x2 grid; let's inspect rows/cols cleanly via white dividers
    # Actually detect_boxes_refined on page_286 might see horizontal white strips separating A/C and B/D.
    # Let's locate the 4 full portrait bounding boxes via simple row/col projection!
    h, w = arr.shape
    roi_y1, roi_y2 = int(h * 0.258), int(h * 0.94)
    # Left column x ~ [80..480], Right column x ~ [490..890]
    # Top row y ~ [420..960], Bottom row y ~ [1020..1560]
    mid_x = w // 2
    # Find horizontal split between top & bottom pair around middle y
    row_dark = (arr[int(h * 0.45) : int(h * 0.72), 100 : w - 100] < 220).mean(axis=1)
    mid_y = int(h * 0.45) + int(np.argmin(row_dark))

    quads = {
        "patricia_AC": (0, roi_y1, mid_x, mid_y),
        "patricia_BD": (mid_x, roi_y1, w, mid_y),
        "john_AC": (0, mid_y, mid_x, roi_y2),
        "john_BD": (mid_x, mid_y, w, roi_y2),
    }

    for key, (qx1, qy1, qx2, qy2) in quads.items():
        sub = arr[qy1:qy2, qx1:qx2]
        ys, xs = np.where(sub < 215)
        if len(xs) == 0:
            continue
        bx1, bx2 = qx1 + int(xs.min()), qx1 + int(xs.max()) + 1
        by1, by2 = qy1 + int(ys.min()), qy1 + int(ys.max()) + 1
        # Save full combined reference
        person, pair = key.split("_")
        face_crop = img.crop((bx1, by1, bx2, by2))
        face_crop.save(out_dir / f"{key}.webp", format="WEBP", quality=88)

        # Find the horizontal white cut gap inside this portrait
        f_arr = np.asarray(face_crop.convert("L"))
        fh, fw = f_arr.shape
        # White cut is near 28%..55% height
        band = (f_arr[int(fh * 0.25) : int(fh * 0.58), int(fw * 0.1) : int(fw * 0.9)] >= 242).mean(axis=1)
        cut_rows = np.where(band > 0.75)[0]
        if len(cut_rows) > 0:
            c_top = int(fh * 0.25) + int(cut_rows.min())
            c_bot = int(fh * 0.25) + int(cut_rows.max()) + 1
            if pair == "AC":
                face_crop.crop((0, 0, fw, c_top)).save(out_dir / f"{person}_A.webp", format="WEBP", quality=88)
                face_crop.crop((0, c_bot, fw, fh)).save(out_dir / f"{person}_C.webp", format="WEBP", quality=88)
            else:
                face_crop.crop((0, 0, fw, c_top)).save(out_dir / f"{person}_B.webp", format="WEBP", quality=88)
                face_crop.crop((0, c_bot, fw, fh)).save(out_dir / f"{person}_D.webp", format="WEBP", quality=88)


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    pages_dir = root / "tmp_pdf_work" / "pages"
    crops_dir = root / "tmp_pdf_work" / "crops"
    app2_dir = root / "public" / "figures" / "app2"
    app4_dir = root / "public" / "figures" / "app4"
    fig_dir = root / "public" / "figures" / "fig"
    crops_dir.mkdir(parents=True, exist_ok=True)
    app2_dir.mkdir(parents=True, exist_ok=True)
    fig_dir.mkdir(parents=True, exist_ok=True)

    manifest = []
    app2_pages = {268, 270, 272, 274, 276, 278, 280}
    app2_counter = 1

    for p in sorted(pages_dir.glob("page_*.jpg")):
        pp = int(p.stem.split("_")[1])
        if pp < 32 or pp >= 286:
            continue
        boxes = detect_boxes_refined(p)
        if not boxes:
            continue
        img = Image.open(p).convert("RGB")
        page_crops = []
        for idx, b in enumerate(boxes, start=1):
            crop = img.crop((b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"]))
            out_name = f"p{pp:03d}_{idx:02d}.webp"
            crop.save(crops_dir / out_name, format="WEBP", quality=86)
            entry = {**b, "file": out_name}
            if pp in app2_pages:
                card_name = f"{app2_counter:02d}.webp"
                crop.save(app2_dir / card_name, format="WEBP", quality=88)
                entry["app2_id"] = app2_counter
                app2_counter += 1
            page_crops.append(entry)

        manifest.append({
            "pdf_page": pp,
            "book_page": pp - 31,
            "count": len(page_crops),
            "crops": page_crops,
        })

    export_appendix4(pages_dir / "page_286.jpg", app4_dir)

    out_json = root / "tmp_pdf_work" / "crops_manifest.json"
    out_json.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    total = sum(m["count"] for m in manifest)
    print(f"Exported {total} chapter/appendix crops across {len(manifest)} pages; app2 cards exported: {app2_counter - 1}")


if __name__ == "__main__":
    main()
