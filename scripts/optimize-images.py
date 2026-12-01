"""Turn photos in photos-original/ into gallery WebP files (small + large).

Usage:  pip install pillow  &&  python scripts/optimize-images.py
Drop full-size originals into photos-original/ with the same names
(award-1.jpg, science-project.jpg, ...) and re-run to get sharper images.
"""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "photos-original", ROOT / "src/assets/img/gallery"
OUT.mkdir(parents=True, exist_ok=True)

for f in sorted(SRC.glob("*.jp*g")) + sorted(SRC.glob("*.png")):
    im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    side = min(im.size)  # square crop, centred
    im = im.crop(((im.width - side) // 2, (im.height - side) // 2, (im.width + side) // 2, (im.height + side) // 2))
    for size in (206, 412):
        out = im.resize((size, size), Image.LANCZOS)
        if side < size:  # upscaling a thumbnail: sharpen a little
            out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=2))
        out.save(OUT / f"{f.stem}-{size}.webp", "WEBP", quality=82, method=6)
    print("ok", f.name)
