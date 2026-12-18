#!/usr/bin/env python3
"""Build a deterministic, vendor-free Windows 2.42.0 runtime pack."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "antigravity-ru-2.42.0-native-windows.zip"
FILES = (
    ("LICENSE", "LICENSE"),
    ("README.md", "docs/2.42.0-source-overlay.md"),
    ("langs/ru/native-2.42.0.json", "langs/ru/native-2.42.0.json"),
    ("scripts/install-native-2.42.0.js", "scripts/install-native-2.42.0.js"),
)
TEMP = OUT.with_suffix(".zip.tmp")
with ZipFile(TEMP, "w") as archive:
    for name, source in FILES:
        info = ZipInfo(name, (2026, 12, 18, 0, 0, 0))
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        info.compress_type = ZIP_DEFLATED
        archive.writestr(info, (ROOT / source).read_bytes())
with ZipFile(TEMP) as archive:
    assert archive.namelist() == [name for name, _ in FILES] and archive.testzip() is None
TEMP.replace(OUT)
digest = sha256(OUT.read_bytes()).hexdigest()
OUT.with_suffix(".sha256").write_text(f"{digest}  {OUT.name}\n", encoding="ascii")
print(digest)
