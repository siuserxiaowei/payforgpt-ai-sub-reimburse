#!/usr/bin/env python3
"""Generate crisp PayForGPT emerald calculator/receipt icons in 16, 32, 48, 128 px."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT / "icons"
SIZES = [16, 32, 48, 128]


def draw_master_icon(size: int = 512) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Smooth emerald gradient rounded square background
    pad = int(size * 0.04)
    radius = int(size * 0.22)
    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle(
        [pad, pad, size - pad, size - pad], radius=radius, fill=255
    )

    grad = Image.new("RGBA", (size, size))
    g_pix = grad.load()
    # Gradient from #065f46 (top-left) -> #047857 (mid) -> #0f766e (bottom-right)
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2.0 * size)
            if t < 0.5:
                u = t * 2.0
                r = int(6 + (4 - 6) * u)
                g = int(95 + (120 - 95) * u)
                b = int(70 + (87 - 70) * u)
            else:
                u = (t - 0.5) * 2.0
                r = int(4 + (15 - 4) * u)
                g = int(120 + (118 - 120) * u)
                b = int(87 + (110 - 87) * u)
            g_pix[x, y] = (r, g, b, 255)

    img.paste(grad, (0, 0), mask)
    draw = ImageDraw.Draw(img)

    # Subtle inner border ring
    draw.rounded_rectangle(
        [pad + 4, pad + 4, size - pad - 4, size - pad - 4],
        radius=radius - 3,
        outline=(167, 243, 208, 95),
        width=max(2, int(size * 0.012)),
    )

    # Crisp ivory receipt/calculator body
    cx1, cy1 = int(size * 0.21), int(size * 0.16)
    cx2, cy2 = int(size * 0.79), int(size * 0.84)
    draw.rounded_rectangle(
        [cx1, cy1, cx2, cy2],
        radius=int(size * 0.09),
        fill=(250, 248, 244, 255),
    )

    # Top calculator display screen (deep slate/emerald)
    sx1, sy1 = int(size * 0.28), int(size * 0.24)
    sx2, sy2 = int(size * 0.72), int(size * 0.42)
    draw.rounded_rectangle(
        [sx1, sy1, sx2, sy2],
        radius=int(size * 0.04),
        fill=(6, 95, 70, 255),
    )

    # Bright mint progress/chart bar inside display
    bx1, by1 = int(size * 0.33), int(size * 0.305)
    bx2, by2 = int(size * 0.57), int(size * 0.355)
    draw.rounded_rectangle(
        [bx1, by1, bx2, by2],
        radius=int(size * 0.025),
        fill=(110, 231, 183, 255),
    )
    # Small accent dot on right side of display
    dx, dy = int(size * 0.65), int(size * 0.33)
    dr = int(size * 0.028)
    draw.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=(252, 211, 77, 255))

    # Crisp geometric Yen/RMB symbol (¥) on lower-left + receipt lines on lower-right
    # Draw bold "¥" stroke with rounded joins
    stroke = max(10, int(size * 0.044))
    y_color = (4, 120, 87, 255)
    yx_center = int(size * 0.415)
    y_top = int(size * 0.495)
    y_mid = int(size * 0.605)
    y_bot = int(size * 0.755)
    y_arm = int(size * 0.095)

    # V top arms
    draw.line(
        [(yx_center - y_arm, y_top), (yx_center, y_mid)],
        fill=y_color,
        width=stroke,
        joint="curve",
    )
    draw.line(
        [(yx_center + y_arm, y_top), (yx_center, y_mid)],
        fill=y_color,
        width=stroke,
        joint="curve",
    )
    # Vertical stem
    draw.line(
        [(yx_center, y_mid - stroke // 4), (yx_center, y_bot)],
        fill=y_color,
        width=stroke,
    )
    # Double horizontal bars for ¥
    bar_w = int(size * 0.095)
    bar_h = max(8, int(size * 0.032))
    draw.line(
        [(yx_center - bar_w, int(size * 0.625)), (yx_center + bar_w, int(size * 0.625))],
        fill=y_color,
        width=bar_h,
    )
    draw.line(
        [(yx_center - bar_w, int(size * 0.695)), (yx_center + bar_w, int(size * 0.695))],
        fill=y_color,
        width=bar_h,
    )

    # Receipt / VAT check lines on lower-right
    rx1, rx2 = int(size * 0.565), int(size * 0.72)
    line_r = int(size * 0.022)
    draw.rounded_rectangle(
        [rx1, int(size * 0.505), rx2, int(size * 0.555)],
        radius=line_r,
        fill=(15, 23, 42, 220),
    )
    draw.rounded_rectangle(
        [rx1, int(size * 0.595), int(size * 0.69), int(size * 0.645)],
        radius=line_r,
        fill=(100, 116, 139, 200),
    )
    # Emerald checkmark badge at bottom-right
    cx, cy = int(size * 0.65), int(size * 0.725)
    cr = int(size * 0.068)
    draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=(4, 120, 87, 255))
    # Crisp white checkmark inside badge
    draw.line(
        [
            (cx - int(cr * 0.45), cy + int(cr * 0.02)),
            (cx - int(cr * 0.1), cy + int(cr * 0.36)),
            (cx + int(cr * 0.48), cy - int(cr * 0.32)),
        ],
        fill=(255, 255, 255, 255),
        width=max(6, int(size * 0.028)),
        joint="curve",
    )

    return img


def main() -> None:
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    master = draw_master_icon(512)
    for sz in SIZES:
        resized = master.resize((sz, sz), Image.Resampling.LANCZOS)
        out = ICONS_DIR / f"icon-{sz}.png"
        resized.save(out, format="PNG", optimize=True)
        print(f"OK {out.name}: {resized.size} mode={resized.mode} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
