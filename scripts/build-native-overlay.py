#!/usr/bin/env python3
"""Build a local Antigravity 2.42.0 Russian web overlay. Never installs it."""
import argparse
from collections import Counter
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import struct
import tempfile
import zipfile

VERSION = "2.42.0"
STOCK_ZIP_SHA256 = "b6f1d9615de1303f1d152b8a13c145d6611c61f8ebaf7800ef4c9c0df53d04e4"
ROOT = Path(__file__).resolve().parents[1]
LS_ANCHOR = "            '--enable_sidecars',\n        ];"
LS_SUFFIX = """
        const russianBundlePath = path_1.default.join(process.resourcesPath, 'web_bundle_ru');
        if (electron_1.app.isPackaged && fs.existsSync(russianBundlePath)) {
            args.push('--web_bundle_path=' + russianBundlePath);
        }"""
LOCALE_BOOT = 'fa=x7e({enabled:b7e(U,aa),storageService:aa(),appConfigLocale:window.__APP_CONFIG__?.locale||void 0})'
LOCAL_BOOT = 'fa=x7e({enabled:!0,storageService:aa(),appConfigLocale:"ru"})'
CACHE_TAG = re.compile(r'(<script src="/main\.js\?v=)[0-9a-f]{8}(">)')
ARCHIVE_END = struct.Struct("<IHHHHIIH")
PLACEHOLDER = re.compile(r"\$[A-Z_][A-Z_0-9]*\$|\{[a-zA-Z_][a-zA-Z_0-9]*\}")
ICU = re.compile(r"\{\s*([a-zA-Z_][a-zA-Z_0-9]*)\s*,\s*(plural|select|selectordinal)\s*,")
ICU_ARM = re.compile(r"\s*(=?[a-zA-Z0-9_-]+)\s*\{")
RUSSIAN_PLURAL_ARMS = {"one", "few", "many"}
REQUIRED_STRINGS = {
    "7707103414423481088": "Предпочтения",
    "345012112188761351": "Агент",
    "329859610175317771": "Система",
    "8053857304041752546": "Голос",
    "7834774376018253394": "Разрешения",
    "1798504081126971167": "Открыть автоматизацию",
    "3923327910547173229": "Масштаб",
}


def require(test, message):
    if not test:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def json_bytes(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode()


def app_version(path):
    with path.open("rb") as stream:
        n, header, _, size = struct.unpack("<IIII", stream.read(16))
        require(n == 4 and 0 < size < header <= 10_000_000, "Invalid ASAR header")
        files = json.loads(stream.read(size))["files"]
        pkg = files["package.json"]
        require(not pkg.get("unpacked") and 0 < pkg["size"] < 100_000, "Unexpected package.json descriptor")
        stream.seek(8 + header + int(pkg["offset"]))
        return json.loads(stream.read(pkg["size"]))["version"]


def find_web_bundle(binary):
    cursor = len(binary) - ARCHIVE_END.size
    while (pos := binary.rfind(b"PK\x05\x06", 0, cursor + 4)) >= 0:
        cursor = pos - 1
        if pos + ARCHIVE_END.size > len(binary):
            continue
        _, disk, directory_disk, count_here, count, size, offset, comment = ARCHIVE_END.unpack_from(binary, pos)
        start = pos - size - offset
        end = pos + ARCHIVE_END.size + comment
        if (disk or directory_disk or not 1 <= count_here == count <= 2000 or
                offset == 0 or start < 0 or end > len(binary) or binary[start:start + 4] != b"PK\x03\x04"):
            continue
        try:
            exact_zip = binary[start:end]
            candidate = zipfile.ZipFile(io.BytesIO(exact_zip))
        except zipfile.BadZipFile:
            continue
        if {"index.html", "main.js", "i18n/en.json", "i18n/ru.json"} <= set(candidate.namelist()):
            if sha(exact_zip) == STOCK_ZIP_SHA256:
                return candidate
            candidate.close()
            raise ValueError("Embedded web bundle is not the verified Windows 2.42.0 build")
        candidate.close()
    raise ValueError("No compatible web bundle in language_server.exe")


def safe_members(archive):
    seen = set()
    for entry in archive.infolist():
        name = entry.filename.rstrip("/")
        path = PurePosixPath(name)
        require(name and not path.is_absolute() and ".." not in path.parts and
                "\\" not in name and ":" not in name and str(path) == name and
                name.casefold() not in seen and (entry.external_attr >> 16) & 0o170000 != 0o120000,
                f"Unsafe or duplicate archive member: {name}")
        seen.add(name.casefold())
        yield entry


def parse_icu(text, match):
    if match.start() != 0:
        return None
    arms = {}
    pos = match.end()
    while (arm := ICU_ARM.match(text, pos)) is not None:
        pos = arm.end()
        level = 1
        end = pos
        while end < len(text) and level:
            level += (text[end] == "{") - (text[end] == "}")
            end += 1
        if level or arm[1] in arms:
            return None
        arms[arm[1]] = text[pos:end - 1]
        pos = end
    return arms if text[pos:].strip() == "}" and "other" in arms else None


def preserve_tokens(before, after):
    original_icu, translated_icu = ICU.search(before), ICU.search(after)
    if not (original_icu or translated_icu):
        return (Counter(PLACEHOLDER.findall(before)) == Counter(PLACEHOLDER.findall(after))
                and before.count("#") == after.count("#")
                and before.count("{") - before.count("}") == after.count("{") - after.count("}") == 0)
    if not (original_icu and translated_icu) or original_icu.groups() != translated_icu.groups():
        return False
    old_arms, new_arms = parse_icu(before, original_icu), parse_icu(after, translated_icu)
    if old_arms is None or new_arms is None or not old_arms.keys() <= new_arms.keys():
        return False
    added = new_arms.keys() - old_arms.keys()
    if added and (original_icu[2] == "select" or not added <= RUSSIAN_PLURAL_ARMS):
        return False
    return all(preserve_tokens(old_arms.get(key, old_arms["other"]), translated)
               for key, translated in new_arms.items())


def apply_catalog(en, ru, overrides):
    require(en.keys() == ru.keys(), "Upstream English and Russian catalog IDs differ")
    changed = {}
    for key, new in overrides.items():
        require(key in en and isinstance(new, str) and new, f"Invalid translation: {key}")
        source = en[key]["message"]
        official = ru[key]["message"]
        require(source == official, f"{key}: upstream translation already differs; review before overwriting")
        require(en[key].get("placeholders") == ru[key].get("placeholders"), f"{key}: official placeholder metadata differs")
        require(preserve_tokens(source, new), f"{key}: message placeholders or ICU branches changed")
        require(new != source, f"{key}: translation did not change")
        changed[key] = {**ru[key], "message": new}
    applied = {**ru, **changed}
    for key, expected in REQUIRED_STRINGS.items():
        require(applied[key]["message"] == expected, f"Missing required UI translation: {key}")
    require(set(changed) == {key for key in ru if ru[key] != applied[key]}, "The catalog changed outside the overlay")
    return applied


def prepare_launcher(electron_stage, source, output):
    stage = electron_stage.resolve(strict=True)
    require(stage.parent == output.parent and stage != output and
            not stage.is_relative_to(source.parent),
            "Use an extracted Electron staging copy beside the output, outside the installed app")
    data = json.loads((stage / "package.json").read_bytes())
    require(data["version"] == VERSION, "The extracted Electron staging copy targets another version")
    path = (stage / "dist" / "languageServer.js").resolve(strict=True)
    require(path.is_relative_to(stage), "The staged launcher links outside the staging folder")
    text = path.read_bytes().decode()
    require(text.count(LS_ANCHOR) == 1 and "--web_bundle_path=" not in text, "Unexpected staged launcher")
    require(output.name == "web_bundle_ru", "The launcher expects the web output directory to be named web_bundle_ru")
    return path, text.replace(LS_ANCHOR, LS_ANCHOR + LS_SUFFIX).encode()


def build(resources, output, locale_file, electron_stage=None):
    src = resources.resolve(strict=True)
    dst = output.resolve()
    require(not dst.exists(), "Use a fresh output directory")
    require(not dst.is_relative_to(src.parent), "Output cannot be in the installation tree")
    asar, server = src / "app.asar", src / "bin" / "language_server.exe"
    require(app_version(asar) == VERSION, f"Expected unmodified Windows Antigravity {VERSION}")
    launcher = prepare_launcher(electron_stage, src, dst) if electron_stage else None
    overlays = json.loads(locale_file.read_bytes())
    require(overlays["target"] == VERSION, "Translation file targets another release")
    with find_web_bundle(server.read_bytes()) as archive:
        members = list(safe_members(archive))
        en_bytes, ru_bytes = archive.read("i18n/en.json"), archive.read("i18n/ru.json")
        en, ru = json.loads(en_bytes), json.loads(ru_bytes)
        applied = apply_catalog(en, ru, overlays["messages"])
        main, html = archive.read("main.js").decode(), archive.read("index.html").decode()
        require(main.count(LOCALE_BOOT) == 1, "The 2.42.0 i18n initialization differs; do not guess")
        localized_main = main.replace(LOCALE_BOOT, LOCAL_BOOT).encode()
        # The same v parameter is used by the app's own language-catalog loader.
        catalog = json_bytes(applied)
        suffix = sha(localized_main + catalog)[:8]
        localized_html, changes = CACHE_TAG.subn(r"\g<1>" + suffix + r"\2", html)
        require(changes == 1, "The 2.42.0 main-script cache key differs")
        localized_html = localized_html.encode()
        replacements = {"index.html": localized_html, "main.js": localized_main, "i18n/ru.json": catalog}
        dst.mkdir(parents=True)
        for member in members:
            if member.is_dir():
                continue
            path = dst / member.filename
            path.parent.mkdir(parents=True, exist_ok=True)
            data = replacements[member.filename] if member.filename in replacements else archive.read(member)
            path.write_bytes(data)
        for member in members:
            if member.is_dir():
                continue
            expected = replacements[member.filename] if member.filename in replacements else archive.read(member)
            require((dst / member.filename).read_bytes() == expected, f"Stage verification failed: {member.filename}")
        if launcher:
            path, data = launcher
            with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as handle:
                temporary = Path(handle.name)
                handle.write(data)
            try:
                os.replace(temporary, path)
            finally:
                temporary.unlink(missing_ok=True)
            require(path.read_bytes() == data, "The staged Electron launcher verification failed")
        return {"version": VERSION, "staged_electron_launcher": bool(launcher), "archive_entries": len(members), "catalog_messages": len(ru),
                "russian_overrides": len(overlays["messages"]), "changed_web_files": sorted(replacements),
                "stock_zip_sha256": STOCK_ZIP_SHA256, "main_cache_key": suffix, "russian_catalog_sha256": sha(catalog)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("resources", type=Path, help="Windows Antigravity 2.42.0 resources directory")
    parser.add_argument("output", type=Path, help="new staging directory outside the installation")
    parser.add_argument("--translations", type=Path, default=ROOT / "langs" / "ru" / "native-2.42.0.json")
    parser.add_argument("--electron-stage", type=Path, help="optionally patch only the language-server launch path in a sibling extracted Electron copy")
    args = parser.parse_args()
    try:
        print(json.dumps(build(args.resources, args.output, args.translations, args.electron_stage), ensure_ascii=False))
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as exc:
        parser.exit(1, f"Error: {exc}\n")


if __name__ == "__main__":
    main()
