"""Создаёт PNG с QR-кодом для адреса сайта."""

import argparse
from urllib.parse import urlsplit

from PIL import Image, ImageDraw
from reportlab.graphics.barcode.qr import QrCodeWidget


def make_qr(url, output):
    qr = QrCodeWidget(url, barLevel="M").qr
    qr.make()
    module_size = 12
    margin = 4
    size = (len(qr.modules) + 2 * margin) * module_size
    image = Image.new("RGB", (size, size), "white")
    draw = ImageDraw.Draw(image)

    for row_index, row in enumerate(qr.modules):
        for column_index, dark in enumerate(row):
            if dark:
                x = (column_index + margin) * module_size
                y = (row_index + margin) * module_size
                draw.rectangle((x, y, x + module_size - 1, y + module_size - 1), fill="black")

    image.save(output, format="PNG")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Полный адрес сайта с https:// или http://")
    parser.add_argument("output", nargs="?", default="site-qr.png")
    args = parser.parse_args()
    parsed = urlsplit(args.url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        parser.error("Укажите полный HTTP-адрес сайта.")
    make_qr(args.url, args.output)


if __name__ == "__main__":
    main()
