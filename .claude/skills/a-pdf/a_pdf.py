#!/usr/bin/env python3
"""Convierte un Markdown en un PDF legible. Todo local: pandoc + Chromium.

    python a_pdf.py documento.md [--salida documento.pdf] [--titulo "..."]
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent


def navegador():
    """El Chromium que haya: Playwright, Chrome o Edge."""
    candidatos = [
        "/opt/pw-browsers/chromium",
        shutil.which("chromium"), shutil.which("chromium-browser"),
        shutil.which("google-chrome"), shutil.which("chrome"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    ]
    for c in candidatos:
        if c and Path(c).exists():
            return c
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada")
    ap.add_argument("--salida", default=None)
    ap.add_argument("--titulo", default=None)
    ap.add_argument("--css", default=str(AQUI / "estilo.css"))
    a = ap.parse_args()

    md = Path(a.entrada).expanduser()
    if not md.exists():
        print(json.dumps({"error": f"no existe {md}"}, ensure_ascii=False)); return 1
    if not shutil.which("pandoc"):
        print(json.dumps({"error": "falta pandoc. Windows: winget install JohnMacFarlane.Pandoc"},
                         ensure_ascii=False)); return 1
    nav = navegador()
    if not nav:
        print(json.dumps({"error": "no encuentro Chrome ni Chromium para imprimir el PDF"},
                         ensure_ascii=False)); return 1

    pdf = Path(a.salida).expanduser() if a.salida else md.with_suffix(".pdf")
    titulo = a.titulo or md.stem.replace("-", " ").capitalize()

    with tempfile.TemporaryDirectory() as tmp:
        html = Path(tmp) / "doc.html"
        # Sin -s: pandoc da solo el cuerpo, y el <head> lo montamos aqui. Asi no
        # sale el titulo dos veces cuando el Markdown ya empieza por un "# ".
        cuerpo = subprocess.run(["pandoc", str(md), "-f", "gfm", "-t", "html5"],
                                check=True, capture_output=True, text=True).stdout
        css = Path(a.css).read_text(encoding="utf-8")
        html.write_text(
            '<!doctype html><html lang="es"><head><meta charset="utf-8">'
            f"<title>{titulo}</title><style>{css}</style></head><body>"
            f"{cuerpo}</body></html>", encoding="utf-8")
        subprocess.run([nav, "--headless", "--no-sandbox", "--disable-gpu",
                        "--no-pdf-header-footer", f"--print-to-pdf={pdf}",
                        html.resolve().as_uri()],
                       check=True, capture_output=True)

    if not pdf.exists():
        print(json.dumps({"error": "el navegador no escribio el PDF"}, ensure_ascii=False)); return 1
    print(json.dumps({"pdf": str(pdf), "kb": round(pdf.stat().st_size / 1024, 1)},
                     ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
