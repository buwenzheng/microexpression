"""Build clean named figure assets in public/figures/fig/ from crops_manifest.json + special strip crops."""
from __future__ import annotations

import json
import shutil
from pathlib import Path
import numpy as np
from PIL import Image


def crop_page_region(page_img: Image.Image, box: tuple[int, int, int, int], out_path: Path) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    page_img.crop(box).save(out_path, format="WEBP", quality=88)


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    pages_dir = root / "tmp_pdf_work" / "pages"
    crops_dir = root / "tmp_pdf_work" / "crops"
    fig_dir = root / "public" / "figures" / "fig"
    fig_dir.mkdir(parents=True, exist_ok=True)

    manifest = {
        m["pdf_page"]: m["crops"]
        for m in json.load(open(root / "tmp_pdf_work" / "crops_manifest.json", encoding="utf-8"))
    }

    # Standard 1-to-1 ordered page -> list of figure IDs (verified against PDF pages & OCR)
    page_to_ids: dict[int, list[str]] = {
        59: ["1A", "1B"],
        63: ["2A", "2B", "2C", "2D"],
        80: ["3A", "3B"],
        81: ["4A", "4B"],
        # 82: 5A, 5B handled specially below (double eye strips)
        83: ["6A", "6B", "7A", "7B"],
        84: ["8A", "8B"],
        85: ["9A", "9B", "9C", "9D"],
        87: ["10A", "10B"],
        97: ["11A", "11B"],
        98: ["12A", "12B"],
        # 99: 13A, 13B, 13C handled specially below (triple eye strips)
        100: ["14A", "14B", "14C", "14D"],
        101: ["15A", "15B", "16A", "16B"],
        102: ["17A", "17B", "17C"],
        103: ["18A", "18B", "18C", "18D"],
        105: ["19A", "19B", "19C", "19D", "19E", "19F"],
        106: ["20A", "20B"],
        108: ["21A", "21B"],
        121: ["22A", "22B"],
        122: ["23A", "23B"],
        124: ["24A", "24B", "24C", "25"],
        125: ["26A", "26B", "26C"],
        126: ["27A", "27B"],
        127: ["28A", "28B", "28C"],
        128: ["29A", "29B"],
        141: ["30A", "30B"],
        142: ["31A", "31B", "31C", "31D", "31E", "31F"],
        144: ["32A", "32B", "32C", "32D"],
        145: ["33A", "33B", "33C", "33D", "33E"],
        146: ["34A", "34B"],
        147: ["35A", "35B"],
        148: ["36A", "36B", "36C", "36D"],
        151: ["37A", "37B", "37C", "38A", "38B"],
        152: ["39"],
        # 153: 40A, 40B, 40C handled with clean split for 40A
        154: ["41A", "41B"],
        167: ["42A", "42B", "42C"],
        169: ["43A", "43B"],
        170: ["44A", "44B", "44C"],
        171: ["45A", "45B", "45C"],
        172: ["46A", "46B", "46C"],
        173: ["47A", "47B"],
        174: ["48A", "48B", "48C"],
        175: ["49A", "49B"],
        188: ["50A", "50B", "50C", "50D"],
        190: ["51A", "51B"],
        191: ["52A", "52B", "52C"],
        192: ["53A", "53B"],
        193: ["54A", "54B", "55A", "55B", "55C"],
        194: ["56A", "56B", "56C"],
        195: ["57A", "57B"],
        196: ["58A", "58B"],
        197: ["59A", "59B"],
        264: ["60"],
        265: ["61A", "61B", "61C"],
    }

    exported: list[str] = []
    for pp, ids in page_to_ids.items():
        crops = manifest.get(pp, [])
        if len(crops) != len(ids):
            raise RuntimeError(f"Page {pp}: expected {len(ids)} crops ({ids}), got {len(crops)}")
        for crop, fig_id in zip(crops, ids):
            src = crops_dir / crop["file"]
            dst = fig_dir / f"{fig_id}.webp"
            shutil.copy2(src, dst)
            exported.append(fig_id)

    # Special case: page 82 (图5A, 图5B eye strips)
    p82 = Image.open(pages_dir / "page_082.jpg").convert("RGB")
    w82, h82 = p82.size
    crop_page_region(p82, (int(w82 * 0.16), int(h82 * 0.27), int(w82 * 0.46), int(h82 * 0.36)), fig_dir / "5A.webp")
    crop_page_region(p82, (int(w82 * 0.52), int(h82 * 0.27), int(w82 * 0.82), int(h82 * 0.36)), fig_dir / "5B.webp")
    exported.extend(["5A", "5B"])

    # Special case: page 99 (图13A, 13B, 13C eye strips)
    p99 = Image.open(pages_dir / "page_099.jpg").convert("RGB")
    w99, h99 = p99.size
    crop_page_region(p99, (int(w99 * 0.21), int(h99 * 0.21), int(w99 * 0.82), int(h99 * 0.28)), fig_dir / "13A.webp")
    crop_page_region(p99, (int(w99 * 0.29), int(h99 * 0.33), int(w99 * 0.82), int(h99 * 0.39)), fig_dir / "13B.webp")
    crop_page_region(p99, (int(w99 * 0.29), int(h99 * 0.415), int(w99 * 0.82), int(h99 * 0.475)), fig_dir / "13C.webp")
    exported.extend(["13A", "13B", "13C"])

    # Special case: page 153 (图40A, 40B, 40C)
    p153 = Image.open(pages_dir / "page_153.jpg").convert("RGB")
    crops_153 = manifest[153]
    # Use 40B's top y and height so 40A excludes the bottom caption text cleanly
    b40 = crops_153[1]
    crop_page_region(p153, (crops_153[0]["x"], b40["y"], crops_153[0]["x"] + 266, b40["y"] + b40["h"]), fig_dir / "40A.webp")
    shutil.copy2(crops_dir / b40["file"], fig_dir / "40B.webp")
    shutil.copy2(crops_dir / crops_153[2]["file"], fig_dir / "40C.webp")
    exported.extend(["40A", "40B", "40C"])

    # Clean Appendix 2 Card 01 (remove scissors icon in top-right margin from page 268)
    p268 = Image.open(pages_dir / "page_268.jpg").convert("RGB")
    b01 = manifest[268][0]
    b02 = manifest[268][1]
    crop_page_region(
        p268,
        (b01["x"], b02["y"], b01["x"] + b02["w"], b02["y"] + b02["h"]),
        root / "public" / "figures" / "app2" / "01.webp",
    )

    print(f"Successfully mapped and exported {len(exported)} chapter figures -> {fig_dir}")


if __name__ == "__main__":
    main()
