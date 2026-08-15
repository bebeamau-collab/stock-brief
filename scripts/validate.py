#!/usr/bin/env python3
"""Small dependency-free validation for the public static demo."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parents[1]
HTML_FILES = (ROOT / "index.html", ROOT / "ter.html")
REQUIRED_FILES = (
    ROOT / "styles.css",
    ROOT / "app.js",
    ROOT / "ter.js",
    ROOT / "recent-reports.js",
    ROOT / "LICENSE",
    ROOT / "DATA_SOURCES.md",
)


class DocumentParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: list[str] = []
        self.references: list[str] = []
        self.scripts: list[str] = []
        self.stylesheets: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if values.get("id"):
            self.ids.append(values["id"] or "")
        for attribute in ("aria-controls", "aria-labelledby", "aria-describedby"):
            if values.get(attribute):
                self.references.extend((values[attribute] or "").split())
        if tag == "script" and values.get("src"):
            self.scripts.append(values["src"] or "")
        if tag == "link" and values.get("rel") == "stylesheet" and values.get("href"):
            self.stylesheets.append(values["href"] or "")


def local_path(reference: str) -> Path | None:
    if reference.startswith(("http://", "https://", "//")):
        return None
    clean = reference.split("?", 1)[0].split("#", 1)[0]
    return (ROOT / clean).resolve()


def validate_html(path: Path) -> list[str]:
    errors: list[str] = []
    parser = DocumentParser()
    parser.feed(path.read_text(encoding="utf-8"))

    duplicate_ids = sorted({item for item in parser.ids if parser.ids.count(item) > 1})
    missing_references = sorted({item for item in parser.references if item not in parser.ids})
    if duplicate_ids:
        errors.append(f"{path.name}: duplicate ids: {', '.join(duplicate_ids)}")
    if missing_references:
        errors.append(f"{path.name}: missing aria targets: {', '.join(missing_references)}")

    for reference in parser.scripts + parser.stylesheets:
        target = local_path(reference)
        if target is not None and not target.is_file():
            errors.append(f"{path.name}: missing local asset: {reference}")
    return errors


def main() -> int:
    errors: list[str] = []
    for path in REQUIRED_FILES:
        if not path.is_file():
            errors.append(f"missing required file: {path.relative_to(ROOT)}")
    for path in HTML_FILES:
        if not path.is_file():
            errors.append(f"missing HTML file: {path.name}")
        else:
            errors.extend(validate_html(path))

    if errors:
        print("Validation failed:")
        for error in errors:
            print(f"- {error}")
        return 1
    print("Validated index.html and ter.html: ids, ARIA references, and local assets are consistent.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
