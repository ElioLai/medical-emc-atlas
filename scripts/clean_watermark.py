#!/usr/bin/env python3
"""
CMDE 扫描版国标/行标红章水印一键清理工具（基于 RGB 红通道分离）

用法:
    python3 scripts/clean_watermark.py input.pdf --pages 8,9,19,22 --out ./clean_pages --dpi 200
    python3 scripts/clean_watermark.py input.pdf --all --out ./clean_pages --dpi 180

原理:
    CMDE 公开 PDF 扫描件中的圆形防伪印章为纯红色（R 通道高亮、G/B 通道暗），
    而正文、表格边框与数学公式为黑色/深灰（R/G/B 通道均暗）。
    提取 R 通道灰度图即可几乎无损抹除红章，大幅提升后续 OCR（如 MinerU）与视觉模型提取精度。
"""
import argparse
import os
import pymupdf
from PIL import Image


def parse_pages(pages_str: str, total: int) -> list[int]:
    result = []
    for part in pages_str.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            start, end = part.split("-", 1)
            for p in range(int(start), int(end) + 1):
                if 1 <= p <= total:
                    result.append(p)
        else:
            p = int(part)
            if 1 <= p <= total:
                result.append(p)
    return sorted(set(result))


def main() -> None:
    parser = argparse.ArgumentParser(description="Remove red CMDE watermark from scanned standard PDFs.")
    parser.add_argument("pdf", help="Input PDF path (keep PDFs outside git repo)")
    parser.add_argument("--pages", help="1-indexed pages, e.g. 1,8-10,19")
    parser.add_argument("--all", action="store_true", help="Export all pages")
    parser.add_argument("--out", default="./clean_pages", help="Output PNG directory")
    parser.add_argument("--dpi", type=int, default=200, help="Render DPI (default: 200)")
    args = parser.parse_args()

    os.makedirs(args.out, exist_ok=True)
    doc = pymupdf.open(args.pdf)
    total = len(doc)
    pages = list(range(1, total + 1)) if args.all else parse_pages(args.pages or "1", total)
    stem = os.path.splitext(os.path.basename(args.pdf))[0]

    for p in pages:
        pix = doc[p - 1].get_pixmap(dpi=args.dpi)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        red_channel, _, _ = img.split()
        out_path = os.path.join(args.out, f"{stem}_p{p:03d}.png")
        red_channel.save(out_path)
    doc.close()
    print(f"Exported {len(pages)} watermark-cleaned pages to {args.out}")


if __name__ == "__main__":
    main()
