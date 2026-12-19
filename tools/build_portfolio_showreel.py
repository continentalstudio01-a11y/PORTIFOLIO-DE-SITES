"""Build the homepage portfolio reel from the site's twelve demo covers."""
from __future__ import annotations

import json
import math
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "dist/media"
BASE_PATH = MEDIA / "abertura.webp"
OUT_DESKTOP = MEDIA / "estudio.mp4"
OUT_MOBILE = MEDIA / "compacto.mp4"

FONT_REG = MEDIA / "Inter_400Regular.ttf"
FONT_BOLD = MEDIA / "Inter_700Bold.ttf"
FONT_SERIF = MEDIA / "BodoniModa_400Regular_Italic.ttf"
FONT_COND = MEDIA / "BarlowCondensed_700Bold_Italic.ttf"
DARK_STYLES = {"velo", "adv", "barber", "curso"}
SERIF_STYLES = {"mesa", "pele", "loft", "mar"}
COND_STYLES = {"velo", "barber"}

LAPTOP_QUAD = [(351, 159), (1251, 34), (1270, 679), (409, 753)]
PHONE_BODY = [
    (1260, 249), (1300, 249), (1494, 267), (1522, 281), (1535, 305),
    (1531, 380), (1509, 794), (1498, 834), (1477, 854), (1440, 860),
    (1235, 844), (1205, 829), (1196, 805), (1200, 735), (1212, 500), (1220, 300),
]
PHONE_QUAD = [(1215, 258), (1526, 286), (1484, 841), (1200, 818)]


def read_catalog() -> list[dict]:
    js = "global.window={}; require('./dist/catalogo.js'); console.log(JSON.stringify(window.catalogo.map(({id,name,brand,title,eyebrow,desc,cta,nav,tone,style})=>({id,name,brand,title,eyebrow,desc,cta,nav,tone,style}))))"
    result = subprocess.run(["node", "-e", js], cwd=ROOT, check=True, capture_output=True, text=True)
    return json.loads(result.stdout)


def color(hex_color: str) -> tuple[int, int, int]:
    value = hex_color.lstrip("#")
    return tuple(int(value[index:index + 2], 16) for index in (0, 2, 4))


def luminance(rgb: tuple[int, int, int]) -> float:
    return sum(channel * weight for channel, weight in zip(rgb, (0.2126, 0.7152, 0.0722))) / 255


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), size=size)


def fitted_font(draw: ImageDraw.ImageDraw, text: str, path: Path, start: int, max_width: int) -> ImageFont.FreeTypeFont:
    for size in range(start, 19, -1):
        candidate = font(path, size)
        if draw.textbbox((0, 0), text, font=candidate)[2] <= max_width:
            return candidate
    return font(path, 20)


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if current and draw.textbbox((0, 0), candidate, font=face)[2] > max_width:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    return lines


def rounded_gradient(width: int, height: int, rgb: tuple[int, int, int], alpha_left: int, alpha_right: int) -> Image.Image:
    gradient = Image.new("RGBA", (width, height))
    pixels = gradient.load()
    for x in range(width):
        amount = x / max(width - 1, 1)
        alpha = round(alpha_left * (1 - amount) + alpha_right * amount)
        for y in range(height):
            pixels[x, y] = (*rgb, alpha)
    return gradient


def make_desktop(project: dict) -> Image.Image:
    width, height = 900, 610
    cover = Image.open(MEDIA / f"{project['id']}.webp").convert("RGB")
    page = ImageOps.fit(cover, (width, height), Image.Resampling.LANCZOS, centering=(0.56, 0.42)).convert("RGBA")
    dark = project["style"] in DARK_STYLES
    ink = (250, 249, 246) if dark else (31, 39, 43)
    wash = (15, 17, 19) if dark else (251, 249, 242)
    page = Image.alpha_composite(page, rounded_gradient(width, height, wash, 218, 5))
    draw = ImageDraw.Draw(page)
    accent = color(project["tone"])
    draw.rectangle((0, 0, width, 68), fill=(*wash, 84))
    draw.line((0, 68, width, 68), fill=(*ink, 35), width=1)
    brand_face = font(FONT_BOLD, 19)
    draw.text((40, 23), project["brand"], font=brand_face, fill=ink)
    nav_face = font(FONT_REG, 12)
    x = width - 42
    for label in reversed(project["nav"]):
        text_width = draw.textbbox((0, 0), label, font=nav_face)[2]
        x -= text_width
        draw.text((x, 29), label, font=nav_face, fill=ink)
        x -= 24

    kicker = project["eyebrow"].upper()
    kicker_face = font(FONT_BOLD, 12)
    draw.text((42, 150), kicker, font=kicker_face, fill=accent)
    title_lines = project["title"].replace("|", "\n").splitlines()
    title_path = FONT_COND if project["style"] in COND_STYLES else FONT_SERIF if project["style"] in SERIF_STYLES else FONT_BOLD
    title_size = 66 if project["style"] in COND_STYLES else 58
    y = 190
    for line in title_lines[:3]:
        face = fitted_font(draw, line, title_path, title_size, 500)
        draw.text((38, y), line, font=face, fill=ink, stroke_width=0)
        y += face.size + 3
    body_face = font(FONT_REG, 17)
    for line in wrap(draw, project["desc"], body_face, 430)[:2]:
        draw.text((42, y + 5), line, font=body_face, fill=ink)
        y += 24
    label = project["cta"]
    button_face = font(FONT_BOLD, 14)
    box = draw.textbbox((0, 0), label, font=button_face)
    button_w = box[2] + 34
    button_y = min(y + 20, height - 75)
    cta_ink = (255, 255, 255) if luminance(accent) < 0.48 else (27, 34, 36)
    draw.rounded_rectangle((42, button_y, 42 + button_w, button_y + 42), radius=21, fill=accent)
    draw.text((59, button_y + 12), label, font=button_face, fill=cta_ink)
    return page.convert("RGB")


def make_mobile(project: dict) -> Image.Image:
    width, height = 280, 540
    cover = Image.open(MEDIA / f"{project['id']}.webp").convert("RGB")
    dark = project["style"] in DARK_STYLES
    page_rgb = (22, 24, 25) if dark else (249, 247, 241)
    ink = (250, 249, 246) if dark else (31, 39, 43)
    accent = color(project["tone"])
    page = Image.new("RGB", (width, height), page_rgb)
    draw = ImageDraw.Draw(page)
    draw.rectangle((0, 0, width, 42), fill=page_rgb)
    draw.text((15, 14), project["brand"], font=font(FONT_BOLD, 13), fill=ink)
    draw.line((249, 16, 265, 16), fill=ink, width=2)
    draw.line((249, 22, 265, 22), fill=ink, width=2)
    draw.line((249, 28, 265, 28), fill=ink, width=2)
    hero = ImageOps.fit(cover, (width, 228), Image.Resampling.LANCZOS, centering=(0.55, 0.38))
    page.paste(hero, (0, 42))
    draw = ImageDraw.Draw(page)
    draw.rectangle((0, 269, width, height), fill=page_rgb)
    draw.rectangle((15, 294, 35, 297), fill=accent)
    kicker = project["eyebrow"].upper()
    kicker_face = font(FONT_BOLD, 9)
    draw.text((15, 305), kicker, font=kicker_face, fill=accent)
    title_path = FONT_COND if project["style"] in COND_STYLES else FONT_SERIF if project["style"] in SERIF_STYLES else FONT_BOLD
    title_size = 31 if project["style"] in COND_STYLES else 28
    title_lines = project["title"].replace("|", "\n").splitlines()
    y = 329
    for line in title_lines[:3]:
        face = fitted_font(draw, line, title_path, title_size, 250)
        draw.text((14, y), line, font=face, fill=ink)
        y += face.size + 2
    body_face = font(FONT_REG, 12)
    y += 5
    for line in wrap(draw, project["desc"], body_face, 250)[:2]:
        draw.text((15, y), line, font=body_face, fill=ink)
        y += 17
    label = project["cta"]
    button_face = font(FONT_BOLD, 11)
    box = draw.textbbox((0, 0), label, font=button_face)
    button_w = min(box[2] + 28, width - 30)
    button_y = min(y + 12, height - 48)
    cta_ink = (255, 255, 255) if luminance(accent) < 0.48 else (27, 34, 36)
    draw.rounded_rectangle((15, button_y, 15 + button_w, button_y + 33), radius=16, fill=accent)
    draw.text((27, button_y + 9), label, font=button_face, fill=cta_ink)
    # Native-style camera island sits above the responsive page content.
    draw.rounded_rectangle((111, 2, 169, 17), radius=8, fill=(7, 8, 9))
    return page


def solve_perspective(destination: list[tuple[int, int]], source: list[tuple[int, int]]) -> tuple[float, ...]:
    matrix, values = [], []
    for (x, y), (u, v) in zip(destination, source):
        matrix.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        values.append(u)
        matrix.append([0, 0, 0, x, y, 1, -v * x, -v * y])
        values.append(v)
    return tuple(np.linalg.solve(np.asarray(matrix, float), np.asarray(values, float)))


def project_screen(screen: Image.Image, quad: list[tuple[int, int]]) -> Image.Image:
    width, height = 1680, 1000
    source = [(0, 0), (screen.width - 1, 0), (screen.width - 1, screen.height - 1), (0, screen.height - 1)]
    layer = screen.convert("RGBA").transform(
        (width, height), Image.Transform.PERSPECTIVE,
        solve_perspective(quad, source), Image.Resampling.BICUBIC,
        fillcolor=(0, 0, 0, 0),
    )
    mask = Image.new("L", (width, height))
    ImageDraw.Draw(mask).polygon(quad, fill=255)
    layer.putalpha(mask)
    return layer


def compose_device(project: dict) -> Image.Image:
    base = Image.open(BASE_PATH).convert("RGBA")
    desktop = project_screen(make_desktop(project), LAPTOP_QUAD)
    base = Image.alpha_composite(base, desktop)
    original = Image.open(BASE_PATH).convert("RGBA")
    phone_mask = Image.new("L", base.size)
    ImageDraw.Draw(phone_mask).polygon(PHONE_BODY, fill=255)
    original.putalpha(phone_mask)
    base = Image.alpha_composite(base, original)
    mobile = project_screen(make_mobile(project), PHONE_QUAD)
    return Image.alpha_composite(base, mobile).convert("RGB")


def render_video(stills: list[Path], output: Path, size: str) -> None:
    fps, clip_seconds, fade_seconds = 30, 1.6, 0.3
    input_args: list[str] = []
    filters: list[str] = []
    for index, still in enumerate(stills):
        input_args += ["-loop", "1", "-framerate", str(fps), "-t", str(clip_seconds), "-i", str(still)]
        filters.append(f"[{index}:v]scale={size}:flags=lanczos,format=yuv420p[v{index}]")
    active = "v0"
    for index in range(1, len(stills)):
        output_label = f"mix{index}"
        offset = (clip_seconds - fade_seconds) * index
        filters.append(
            f"[{active}][v{index}]xfade=transition=fade:duration={fade_seconds}:offset={offset:.3f}[{output_label}]"
        )
        active = output_label
    command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *input_args,
               "-filter_complex", ";".join(filters), "-map", f"[{active}]", "-an", "-r", str(fps),
               "-c:v", "libx264", "-preset", "medium", "-crf", "25", "-pix_fmt", "yuv420p",
               "-movflags", "+faststart", str(output)]
    subprocess.run(command, check=True)


def main() -> None:
    projects = read_catalog()
    base = Image.open(BASE_PATH)
    if base.size != (1680, 1000):
        raise ValueError(f"Expected 1680x1000 device mockup, got {base.size}")
    with tempfile.TemporaryDirectory(prefix="continental-reel-") as temp:
        temp_dir = Path(temp)
        stills: list[Path] = []
        for index, project in enumerate(projects):
            frame = compose_device(project)
            path = temp_dir / f"frame-{index:02d}-{project['id']}.png"
            frame.save(path, optimize=True)
            stills.append(path)
        # Transition back to the opening project before the loop restarts.
        render_video(stills + [stills[0]], OUT_DESKTOP, "1680:1000")
        render_video(stills + [stills[0]], OUT_MOBILE, "840:500")
    print(json.dumps({"projects": [p["name"] for p in projects], "desktop": str(OUT_DESKTOP), "mobile": str(OUT_MOBILE)}))


if __name__ == "__main__":
    main()
