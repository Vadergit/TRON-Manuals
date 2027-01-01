"""Package the 3.8 viewer, assets and five print editions as a standalone local file."""

import json, base64, re, mimetypes
from pathlib import Path

base = Path("Tron380")


def encode(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


def uri(path):
    return "data:" + mimetypes.guess_type(str(path))[0] + ";base64," + encode(path)


src = (
    (base / "index.html")
    .read_text()
    .replace("‹ Alle Handbücher", "‹ TRON 3.8")
    .replace("TRON Manuals</b>", "TRON Manuals · Offline</b>")
)
src = src.replace("../index.html#manuals", "#1")
src = re.sub(
    r'<link\s+rel="stylesheet"\s+href="([^"?]+)[^"]*"\s*/>',
    lambda m: "<style>" + (base / m[1]).read_text() + "</style>",
    src,
)
src = re.sub(r"\.\./[\w-]+\.png", lambda m: uri(base / m[0]), src)
images = {
    p.name: uri(p)
    for p in [
        base / "preview.png",
        Path("elite/intro/wordmark.png"),
        *Path("elite/intro").glob("kit*.jpg"),
        Path("elite/intro/kit-syringe.png"),
        base / "bay.png",
        base / "motor3220.png",
        *(
            Path("elite/intro") / (name + ".jpg")
            for name in ["swash", "tail", "esc", "fbl"]
        ),
    ]
}
books = {
    lang: encode(Path("output/pdf/TRON-3.8-Classic-" + lang + ".pdf"))
    for lang in ("de", "en", "zh", "fr", "it")
}
payload = (base / "elite.tron3d.js").read_text().split('"')[1]
radio = Path("elite/radio")
radio_assets = {
    str(path.relative_to(radio)): uri(path)
    for pattern in ("boot/*/*/splash.png", "TX*/splash.png", "widgets/*.bmp", "TRON-*.zip")
    for path in radio.glob(pattern)
}
assets = (
    "const offlineRadio=" + json.dumps(radio_assets) + ";" +
    'const offlinePayload="'
    + payload
    + '";const offlineImages='
    + json.dumps(images)
    + ";const offlineBooks="
    + json.dumps(books)
    + ";"
)


def inline(m):
    code = (base / m[1]).read_text().replace('link("../index.html#manuals")', '"#1"')
    if m[1] == "radio.js":
        code = (base / "radio-images.js").read_text() + code
    if m[1] == "app.js":
        code = assets + code
    return "<script>" + code.replace("</script", "<\\/script") + "</script>"


src = re.sub(r'<script src="([^"?]+)[^"]*"></script>', inline, src)
src = src.replace(
    "</head>", "<!--\n" + Path("vendor/three.LICENSE").read_text() + "\n-->\n</head>"
)
assert (
    "const offlinePayload=" in src
    and "<script src=" not in src
    and 'rel="stylesheet"' not in src
)
out = Path("TRON-3.8-Offline.html")
out.write_text(src)
print(out, out.stat().st_size)
