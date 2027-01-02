"""Bundle the editable project for classrooms that distribute one HTML file."""
import base64
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent


def read(path):
    return (ROOT / path).read_text(encoding="utf-8-sig")


def embed(path, mime):
    content = (ROOT / path).read_bytes()
    if content.startswith(b"version https://git-lfs.github.com/spec/v1"):
        raise ValueError(f"{path} is a Git LFS pointer. Run 'git lfs pull' before building.")
    data = base64.b64encode(content).decode("ascii")
    return f"data:{mime};base64,{data}"


def style(match):
    css = read(match[1])
    if "../vendor/Baloo2.ttf" in css:
        css = css.replace("../vendor/Baloo2.ttf", embed("vendor/Baloo2.ttf", "font/ttf"))
    return f"<style>\n{css}</style>"


def script(match):
    js = read(match[1]).replace("</script", r"<\/script")
    return f"<script>\n{js}\n</script>"


def build():
    html = read("index.html")
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', style, html)
    html = re.sub(r'<script src="([^"]+)"></script>', script, html)
    # Use the same soundtrack as the web version, even when the HTML is moved.
    html = re.sub(r'(<audio id="music" src=")([^"]+)"',
                  lambda m: m[1] + embed(m[2], "audio/mpeg") + '"', html)
    # Include the license texts in the single-file distribution, too.
    licenses = "\n".join(read(path) for path in [
        "LICENSE", "vendor/THREE-LICENSE.txt", "vendor/BALOO-LICENSE.txt"
    ])
    html = html.replace("</body>", f'<script type="text/plain" id="licenses">\n{licenses}</script>\n</body>')
    (ROOT / "Bin-Tet-Clean-Up.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    build()
