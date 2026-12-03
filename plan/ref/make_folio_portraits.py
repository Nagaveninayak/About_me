from pathlib import Path

from PIL import Image

src_dir = Path(r"D:\WORK\About_me\plan")
out_dir = Path(r"D:\WORK\About_me\public\images\about")
out_dir.mkdir(parents=True, exist_ok=True)

# Portfolio accents
CYAN = (34, 211, 238)  # #22d3ee
INDIGO = (99, 102, 241)  # #6366f1


def remap(pixel):
    r, g, b, _a = pixel
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    greenish = max(0.0, min(1.0, (g - max(r, b) + 40.0) / 120.0))
    strength = max(0.0, min(1.0, (lum - 8.0) / 90.0)) * (0.35 + 0.65 * greenish)
    alpha = int(max(0.0, min(255.0, strength * 255.0)))
    if alpha < 4:
        return (0, 0, 0, 0)

    mix = max(0.0, min(1.0, lum / 180.0))
    glow = min(1.0, strength + 0.08)
    nr = int(CYAN[0] * mix + INDIGO[0] * (1.0 - mix))
    ng = int(CYAN[1] * mix + INDIGO[1] * (1.0 - mix))
    nb = int(CYAN[2] * mix + INDIGO[2] * (1.0 - mix))
    return (
        max(0, min(255, int(nr * glow))),
        max(0, min(255, int(ng * glow))),
        max(0, min(255, int(nb * glow))),
        alpha,
    )


for name in ["front_green.png", "side_green.png"]:
    im = Image.open(src_dir / name).convert("RGBA")
    out = Image.new("RGBA", im.size)
    out.putdata([remap(p) for p in im.getdata()])
    out_name = name.replace("_green", "_folio")
    out.save(out_dir / out_name, optimize=True)
    print(f"{name} -> {out_name} {out.size}")
