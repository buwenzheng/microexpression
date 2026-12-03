"""Extract all 287 scanned page images from the source PDF into tmp_pdf_work/pages."""
from __future__ import annotations

import glob
import json
import os
from pathlib import Path
from PIL import Image
import PyPDF2


def extract_page_image(page: PyPDF2.PageObject, out_file: Path) -> tuple[int, int]:
    """Extract the primary full-page image from a PDF page and save as JPEG."""
    res = page.get("/Resources", {})
    xo = res.get("/XObject")
    if xo is None:
        return 0, 0
    xo_obj = xo.get_object()
    best_obj = None
    best_area = -1
    for _, v in xo_obj.items():
        obj = v.get_object()
        if obj.get("/Subtype") == "/Image":
            w = int(obj.get("/Width", 0))
            h = int(obj.get("/Height", 0))
            if w * h > best_area:
                best_area = w * h
                best_obj = obj
    if best_obj is None:
        return 0, 0

    w = int(best_obj.get("/Width", 0))
    h = int(best_obj.get("/Height", 0))
    flt = best_obj.get("/Filter")
    flt_list = [str(f) for f in flt] if isinstance(flt, list) else [str(flt)]
    data = best_obj.get_data()

    if "/DCTDecode" in flt_list:
        out_file.write_bytes(data)
    else:
        cs = str(best_obj.get("/ColorSpace", "/DeviceRGB"))
        mode = "RGB" if "RGB" in cs else "L"
        img = Image.frombytes(mode, (w, h), data)
        img.save(out_file, format="JPEG", quality=92)
    return w, h


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    pdf_files = list(root.glob("*.pdf"))
    if not pdf_files:
        raise FileNotFoundError(f"No PDF file found in {root}")
    pdf_path = pdf_files[0]

    out_dir = root / "tmp_pdf_work" / "pages"
    out_dir.mkdir(parents=True, exist_ok=True)

    reader = PyPDF2.PdfReader(str(pdf_path))
    total = len(reader.pages)
    manifest = []

    for idx, page in enumerate(reader.pages, start=1):
        out_file = out_dir / f"page_{idx:03d}.jpg"
        w, h = extract_page_image(page, out_file)
        if w > 0:
            manifest.append({
                "pdf_page": idx,
                "book_page": idx - 31 if idx >= 32 else None,
                "file": str(out_file.relative_to(root)),
                "width": w,
                "height": h,
                "bytes": out_file.stat().st_size,
            })
        else:
            manifest.append({"pdf_page": idx, "file": None, "width": 0, "height": 0})

    manifest_path = root / "tmp_pdf_work" / "pages_manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Extracted {total} pages from {pdf_path.name} -> {out_dir}")


if __name__ == "__main__":
    main()
