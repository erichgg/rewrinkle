"""Draws the logo and writes web/logo.ico, web/logo.png, web/icon.png, and the SVGs here.

    python -I -X utf8 brand/draw.py

A head with the top lifted off, and the folds showing.
16 and 24 are drawn on whole pixels of their own, because the folds blur when the large one is shrunk that far.
"""
from pathlib import Path

import fitz
from PIL import Image

HERE = Path(__file__).resolve().parent
WEB = HERE.parent / "web"
MINT, DEEP, PINE = "#4BE8B2", "#1FA67B", "#0B3B33"


def svg(n, corner, body):
    a, m = f"A{corner} {corner} 0 0 1", n - corner  # arcs, because some renderers cut the corners of a rounded rect
    tile = f'<path d="M{corner} 0H{m}{a} {n} {corner}V{m}{a} {m} {n}H{corner}{a} 0 {m}V{corner}{a} {corner} 0Z" fill="{PINE}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" width="{n}" height="{n}">{tile}{body}</svg>\n'


def rounded(d, fill):
    return f'<path d="{d}" fill="{fill}" stroke="{fill}" stroke-width="3" stroke-linejoin="round"/>'


DRAWINGS = {
    64: svg(64, 15, rounded("M12.5 26A18.2 17.5 0 0 1 49 26Z", MINT)
        + f'<path d="M9 19.5H19.5A4 4 0 0 0 23.5 15.5V14.5M31.5 5V11A4 4 0 0 0 35.5 15H37.5M53 20.5H44A4 4 0 0 0 40 24.5" fill="none" stroke="{PINE}" stroke-width="2.8" stroke-linecap="round"/>'
        + rounded("M12.5 35H49L53.5 44H49V47.5A5 5 0 0 1 44 52.5H40V56.5H21V49.5A19 19 0 0 1 12.5 35Z", DEEP)),
    24: svg(24, 5, f'<path d="M4 10V9.5A7.5 7.5 0 0 1 19 9.5V10Z" fill="{MINT}"/>'
        f'<path d="M3 7H7V5H8V8H3ZM11 1H12V4H14V5H11ZM20 7H16V9H15V6H20Z" fill="{PINE}"/>'
        f'<path d="M4 12H18L21 16H18V18H16V21H8V18Q4 16 4 12Z" fill="{DEEP}"/>'),
    16: svg(16, 3.5, f'<path d="M2 7V6.5A5 5 0 0 1 12 6.5V7Z" fill="{MINT}"/>'
        f'<path d="M1 5H4V4H5V6H1ZM8 1H9V4H8Z" fill="{PINE}"/>'
        f'<path d="M2 8H12L14 11H12V12H10V14H5V12Q2 11 2 8Z" fill="{DEEP}"/>'),
}


def picture(n):
    grid = n if n in DRAWINGS else 64
    p = fitz.open(stream=DRAWINGS[grid].encode(), filetype="svg")[0].get_pixmap(matrix=fitz.Matrix(n / grid, n / grid), alpha=True)
    return Image.frombytes("RGBa", (p.width, p.height), p.samples).convert("RGBA")


def phone():
    """For a phone's home screen: no rounded corners, and room around the edge, because phones cut their own shape out of it."""
    art = DRAWINGS[64].split("/>", 1)[1].rsplit("</svg>", 1)[0]
    page = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" fill="{PINE}"/><g transform="translate(7 7) scale(.78)">{art}</g></svg>'
    p = fitz.open(stream=page.encode(), filetype="svg")[0].get_pixmap(matrix=fitz.Matrix(8, 8), alpha=False)
    return Image.frombytes("RGB", (p.width, p.height), p.samples)


if __name__ == "__main__":
    phone().save(WEB / "icon.png", optimize=True)
    for n, text in DRAWINGS.items():
        (HERE / f"logo-{n}.svg").write_text(text, encoding="utf-8")
    sizes = [16, 20, 24, 32, 36, 40, 48, 64, 256]
    pictures = {n: picture(n) for n in sizes}
    pictures[256].save(WEB / "logo.png", optimize=True)
    pictures[256].save(WEB / "logo.ico", sizes=[(n, n) for n in sizes], append_images=[pictures[n] for n in sizes[:-1]])
