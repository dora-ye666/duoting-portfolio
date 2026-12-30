#!/usr/bin/env python3
"""Batch-import certificate photos for the portfolio's certificate archive.

Usage:
    python3 scripts/import_certificates.py /path/to/certificates
    python3 scripts/import_certificates.py /path/to/certificates.zip

Optional metadata: put a certificates.csv beside the images (inside the source
folder or zip) with columns:
    file,title,category,year,issuer,description
`file` is the image filename or its relative path.

The script:
  * accepts jpg / jpeg / png / webp and nested folders
  * resizes images to a 1600px long edge, strips EXIF, and saves web JPEGs
  * writes assets/certificates/certificates.js for the page to render
  * removes stale web images recorded in the previous generated manifest
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError as exc:  # pragma: no cover - friendly CLI error
    raise SystemExit(
        "Pillow is required. Use a Python environment with Pillow installed, "
        "then run this script again."
    ) from exc

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "assets" / "certificates"
MANIFEST_JS = OUTPUT_DIR / "certificates.js"
IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Batch-import certificate images")
    parser.add_argument("source", help="a folder with certificate images, or a .zip")
    parser.add_argument("--max-edge", type=int, default=1600, help="maximum image edge (default: 1600)")
    parser.add_argument("--quality", type=int, default=82, help="JPEG quality (default: 82)")
    parser.add_argument("--default-category", default="荣誉证书", help="category for uncategorised images")
    return parser.parse_args()


def safe_slug(value: str, fallback: str = "certificate") -> str:
    value = re.sub(r'[\\/:*?"<>|\x00-\x1f]', "-", value).strip(" .-")
    value = re.sub(r"\s+", " ", value)
    return value[:72] or fallback


def file_key(value: str) -> str:
    return value.strip().replace("\\", "/").lstrip("./")


def read_previous_manifest() -> list[dict]:
    if not MANIFEST_JS.exists():
        return []
    text = MANIFEST_JS.read_text(encoding="utf-8")
    match = re.search(r"window\.PORTFOLIO_CERTIFICATES\s*=\s*(\[.*\])\s*;", text, re.S)
    if not match:
        return []
    try:
        value = json.loads(match.group(1))
    except json.JSONDecodeError:
        return []
    return value if isinstance(value, list) else []


def load_metadata(source_root: Path) -> tuple[dict[str, dict], Path | None]:
    candidates = sorted(source_root.rglob("certificates.csv"))
    if not candidates:
        return {}, None

    csv_path = candidates[0]
    lookup: dict[str, dict] = {}
    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        for order, row in enumerate(reader):
            raw_file = (row.get("file") or "").strip()
            if not raw_file:
                continue
            item = {
                "title": (row.get("title") or "").strip(),
                "category": (row.get("category") or "").strip(),
                "year": (row.get("year") or "").strip(),
                "issuer": (row.get("issuer") or "").strip(),
                "description": (row.get("description") or "").strip(),
                "alt": (row.get("alt") or "").strip(),
                "order": order,
            }
            normalized = file_key(raw_file)
            lookup[normalized] = item
            lookup.setdefault(Path(normalized).name, item)
    return lookup, csv_path


def iter_images(source_root: Path) -> list[Path]:
    return sorted(
        (
            path
            for path in source_root.rglob("*")
            if path.is_file()
            and path.suffix.lower() in IMAGE_SUFFIXES
            and not any(part.startswith(".") for part in path.relative_to(source_root).parts)
        ),
        key=lambda path: path.relative_to(source_root).as_posix().lower(),
    )


def open_image_as_rgb(path: Path) -> Image.Image:
    with Image.open(path) as image:
        image = ImageOps.exif_transpose(image)
        if image.mode in ("RGBA", "LA") or "transparency" in image.info:
            rgba = image.convert("RGBA")
            background = Image.new("RGB", rgba.size, "#ffffff")
            background.paste(rgba, mask=rgba.getchannel("A"))
            return background
        return image.convert("RGB")


def export_image(source: Path, destination: Path, max_edge: int, quality: int) -> tuple[int, int]:
    image = open_image_as_rgb(source)
    if max(image.size) > max_edge:
        image.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, "JPEG", quality=quality, optimize=True, progressive=True, subsampling=1)
    return image.size


def extract_zip(path: Path) -> tuple[tempfile.TemporaryDirectory, Path]:
    temp = tempfile.TemporaryDirectory(prefix="certificates-import-")
    target = Path(temp.name)
    with zipfile.ZipFile(path) as archive:
        for info in archive.infolist():
            resolved = (target / info.filename).resolve()
            if target.resolve() not in resolved.parents and resolved != target.resolve():
                raise SystemExit(f"Refusing unsafe zip path: {info.filename}")
        archive.extractall(target)
    return temp, target


def main() -> int:
    args = parse_args()
    source = Path(args.source).expanduser().resolve()
    if not source.exists():
        raise SystemExit(f"Source not found: {source}")

    temp_handle = None
    if source.is_file():
        if source.suffix.lower() != ".zip":
            raise SystemExit("Source must be a folder or a .zip archive.")
        temp_handle, source_root = extract_zip(source)
    else:
        source_root = source

    try:
        if OUTPUT_DIR.resolve() in source_root.resolve().parents or source_root.resolve() == OUTPUT_DIR.resolve():
            raise SystemExit("Source folder must be outside assets/certificates.")

        images = iter_images(source_root)
        if not images:
            raise SystemExit("No .jpg / .jpeg / .png / .webp images found in the source.")

        metadata, metadata_path = load_metadata(source_root)
        metadata_base = metadata_path.parent if metadata_path else source_root
        previous_manifest = read_previous_manifest()

        pending: list[tuple[Path, str, dict]] = []
        for image_path in images:
            relative = image_path.relative_to(source_root).as_posix()
            meta = metadata.get(relative) or metadata.get(image_path.name) or {}
            parent = image_path.parent
            fallback_category = (
                parent.name
                if parent.resolve() != source_root.resolve() and parent.name
                else args.default_category
            )
            stem = image_path.stem.strip() or "certificate"
            title = meta.get("title") or re.sub(r"[_]+", " ", stem).strip()
            if metadata_path is not None:
                try:
                    rel_to_meta = image_path.relative_to(metadata_base).as_posix()
                    meta = metadata.get(rel_to_meta) or meta
                except ValueError:
                    pass
            pending.append(
                (
                    image_path,
                    relative,
                    {
                        "title": title,
                        "category": meta.get("category") or fallback_category,
                        "year": meta.get("year") or "",
                        "issuer": meta.get("issuer") or "",
                        "description": meta.get("description") or "",
                        "alt": meta.get("alt") or "",
                        "order": meta.get("order"),
                    },
                )
            )

        # Optional CSV order wins; remaining images stay in filename order.
        pending.sort(key=lambda entry: (entry[2]["order"] is None, entry[2]["order"] or 0, entry[1].lower()))

        OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
        entries: list[dict] = []
        new_files: set[Path] = set()

        for index, (image_path, relative, meta) in enumerate(pending, start=1):
            destination = OUTPUT_DIR / f"cert-{index:03d}-{safe_slug(image_path.stem)}.jpg"
            export_image(image_path, destination, args.max_edge, args.quality)
            new_files.add(destination.resolve())
            alt = meta["alt"] or f"{meta['title']}证书图片" + (f"（{meta['year']}）" if meta["year"] else "")
            entries.append(
                {
                    "image": destination.relative_to(ROOT).as_posix(),
                    "title": meta["title"],
                    "category": meta["category"],
                    "year": meta["year"],
                    "issuer": meta["issuer"],
                    "description": meta["description"],
                    "alt": alt,
                }
            )

        manifest_body = json.dumps(entries, ensure_ascii=False, indent=2)
        MANIFEST_JS.write_text(
            "/* Generated by scripts/import_certificates.py. "
            "Put real photos in the source folder, then rerun the importer. */\n"
            "window.PORTFOLIO_CERTIFICATES = "
            + manifest_body
            + ";\n",
            encoding="utf-8",
        )

        removed = 0
        for old in previous_manifest:
            old_image = old.get("image") if isinstance(old, dict) else None
            if not old_image:
                continue
            old_path = (ROOT / old_image).resolve()
            if OUTPUT_DIR.resolve() in old_path.parents and old_path not in new_files and old_path.exists():
                old_path.unlink()
                removed += 1

        categories: dict[str, int] = {}
        for entry in entries:
            categories[entry["category"]] = categories.get(entry["category"], 0) + 1
        print(f"Imported {len(entries)} certificates -> {MANIFEST_JS.relative_to(ROOT)}")
        print("Categories: " + ", ".join(f"{name} {count}" for name, count in categories.items()))
        if removed:
            print(f"Removed {removed} stale certificate image(s) from the previous import.")
        return 0
    finally:
        if temp_handle is not None:
            temp_handle.cleanup()


if __name__ == "__main__":
    sys.exit(main())
