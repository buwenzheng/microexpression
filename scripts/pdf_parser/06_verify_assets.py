"""Verify all figure WebP assets referenced in TypeScript data files exist on disk and are valid images."""
from __future__ import annotations

import re
from pathlib import Path
from PIL import Image


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    pub_fig = root / "public" / "figures"

    # 1. Verify all figures in src/data/figures.ts
    fig_ts = (root / "src" / "data" / "figures.ts").read_text(encoding="utf-8")
    fig_ids = re.findall(r"fig\('([^']+)'", fig_ts)
    assert len(fig_ids) >= 155, f"Expected >= 155 figures, got {len(fig_ids)}"
    for fid in fig_ids:
        p = pub_fig / "fig" / f"{fid}.webp"
        assert p.exists(), f"Missing figure image: {p}"
        with Image.open(p) as im:
            assert im.width > 40 and im.height > 30, f"Invalid size for {p}: {im.size}"

    # 2. Verify all 54 Appendix 2 cards
    for i in range(1, 55):
        p = pub_fig / "app2" / f"{i:02d}.webp"
        assert p.exists(), f"Missing Appendix 2 card: {p}"
        with Image.open(p) as im:
            assert im.width >= 200 and im.height >= 250, f"Invalid size for {p}: {im.size}"

    # 3. Verify Appendix 4 puzzle slices
    for person in ("patricia", "john"):
        for part in ("A", "B", "C", "D"):
            p = pub_fig / "app4" / f"{person}_{part}.webp"
            assert p.exists(), f"Missing Appendix 4 slice: {p}"
            with Image.open(p) as im:
                assert im.width >= 200 and im.height >= 50

    total_mb = sum(f.stat().st_size for f in pub_fig.rglob("*.webp")) / 1024 / 1024
    print(f"Verified {len(fig_ids)} chapter figures + 54 Appendix 2 cards + 8 Appendix 4 slices (total {total_mb:.2f} MB)")


if __name__ == "__main__":
    main()
