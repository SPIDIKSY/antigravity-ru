#!/usr/bin/env python3
"""Regression checks for the source-only overlay builder."""
import io
from pathlib import Path
import runpy
import unittest
import zipfile

M = runpy.run_path(str(Path(__file__).with_name("build-native-overlay.py")))


class OverlayTests(unittest.TestCase):
    def test_literal_tokens_count(self):
        check = M["preserve_tokens"]
        self.assertTrue(check("Save $FILE$ to $PATH$", "В $PATH$ сохранить $FILE$"))
        self.assertFalse(check("Save $FILE$ to $PATH$", "Сохранить $FILE$: $FILE$"))
        self.assertFalse(check("$FILE$ $FILE$", "$FILE$"))

    def test_plural_arms_keep_scoped_tokens(self):
        check = M["preserve_tokens"]
        old = "{N, plural, =1 {# file in {path}} other {# files in {path}}}"
        valid = "{N, plural, =1 {# файл в {path}} few {# файла в {path}} other {# файлов в {path}}}"
        self.assertTrue(check(old, valid))
        self.assertFalse(check(old, valid.replace("# файла в {path}", "# файла")))
        self.assertFalse(check(old, valid.replace("# файлов в {path}", "файлы в {path}")))
        self.assertFalse(check(old, valid.replace("=1", "one")))

    def test_select_does_not_allow_new_arms(self):
        check = M["preserve_tokens"]
        old = "{K, select, file {Open {path}} other {Read {path}}}"
        self.assertTrue(check(old, "{K, select, file {Открыть {path}} other {Читать {path}}}"))
        self.assertFalse(check(old, "{K, select, file {Открыть {path}} few {Читать {path}} other {Читать {path}}}"))
        self.assertFalse(check(old, "{K, select, file {Открыть} other {Читать {path} {path}}}"))

    def test_archive_sha_rejects_mixed_version(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as archive:
            for name in ("index.html", "main.js", "i18n/en.json", "i18n/ru.json"):
                archive.writestr(name, "{}")
        with self.assertRaisesRegex(ValueError, "not the verified"):
            M["find_web_bundle"](b"prefix" + buf.getvalue() + b"suffix")

    def test_unsafe_archived_paths_rejected(self):
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as archive:
            archive.writestr("../out", "")
        with zipfile.ZipFile(buf) as archive:
            with self.assertRaisesRegex(ValueError, "Unsafe"):
                list(M["safe_members"](archive))


if __name__ == "__main__":
    unittest.main()
