"""Bundle the multilingual Elite including the encrypted model for offline use."""

from pathlib import Path
import base64, re, json, mimetypes

base = Path("elite")
out = Path("TRON-7-Elite-Offline.html")


def data(p):
    return (
        "data:"
        + mimetypes.guess_type(p.name)[0]
        + ";base64,"
        + base64.b64encode(p.read_bytes()).decode()
    )


src = (base / "index.html").read_text()
container = (base / "elite.tron3d.js").read_text()
prefix = 'document.currentScript.tron3d="'
if not (container.startswith(prefix) and container.endswith('";\n')):
    raise ValueError("Unexpected TRON3D transport")
payload = container[len(prefix) : -3]
base64.b64decode(payload, validate=True)
src = (
    src.replace("../index.html#manuals", "#1")
    .replace("‹ Alle Handbücher", "‹ TRON 7.0 Elite")
    .replace(">Feedback ↗", ">Feedback (online) ↗")
    .replace("TRON Manuals</b>", "TRON Manuals · Offline</b>")
)
src = re.sub(
    r'<link rel="stylesheet" href="([^"?]+)[^"]*" />',
    lambda m: "<style>" + (base / m[1]).read_text() + "</style>",
    src,
)
for preview in [*base.glob("intro/*-service.png"), *base.glob("intro/washer-*.webp"), *base.glob("intro/servo-fit-*.webp")]:
    src = re.sub(r"intro/" + re.escape(preview.name) + r"(?:\?v=[\w-]+)?", lambda _: data(preview), src)
src = re.sub(r"\.\./[\w-]+\.png", lambda m: data(base / m[0]), src)
imgs = {
    p.name: data(p)
    for folder in ["intro", "pages"]
    for p in (base / folder).iterdir()
    if (folder != "pages" or p.stem in {"7","8","15","24","27","49"}) and p.suffix in [".jpg", ".webp", ".png"] and not p.name.endswith("-service.png") and not p.name.startswith(("washer-", "servo-fit-"))
}


def inline(m):
    js = (base / m[1]).read_text()
    if m[1] == "app.js":
        js = (
            js[: js.index('  const script = document.createElement("script");')]
            + "  setTimeout(() => loadModel(offlinePayload),0);\n"
            + js[js.index("}\nfunction unavailable()") :]
        )
        js = (
            js.replace(
                'src="intro/elite.jpg"', """src="'+offlineImages["elite.jpg"]+'" """
            )
            .replace(
                """src="intro/' +
                img +
                '.jpg">""",
                """src="' + offlineImages[img+".jpg"] + '">""",
            )
        )
        js = (
            "const offlineImages="
            + json.dumps(imgs)
            + ";\n"
            + "const offlinePayload="
            + json.dumps(payload)
            + ";"
            + "\n"
            + js
        )
    if m[1] == "articles.js":
        js = (
            js.replace("Shop ↗", "Shop (online) ↗")
            .replace(
                'href="../Elite-Zentralstueck.pdf" target="_blank"',
                'href="'
                + data(Path("Elite-Zentralstueck.pdf"))
                + '" download="Elite-Zentralstueck.pdf"',
            )
        )
    js = js.replace('link("../index.html#manuals")', '"#1"').replace(
        "../index.html#manuals", "#1"
    )
    return "<script>" + js.replace("</script", "<\\/script") + "</script>"


src = re.sub(r'<script src="([^"?]+)[^"]*"></script>', inline, src)
src = src.replace(
    "</head>", "<!--\n" + Path("vendor/three.LICENSE").read_text() + "\n-->\n</head>"
)
if (
    len(imgs) != 23
    or "loadModel(offlinePayload)" not in src
    or 'src="intro/' in src
    or 'src="pages/' in src
    or 'src="../' in src
):
    raise ValueError("Review offline asset references")
out.write_text(src)
print(len(imgs), out.stat().st_size)
