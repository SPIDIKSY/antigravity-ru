const { execFileSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ver = process.argv[2] || '2.38.0';

const pyScript = [
  'import os, sys, time, zipfile',
  'root_dir = sys.argv[1]',
  'version = sys.argv[2]',
  'os.chdir(root_dir)',
  'out_zip = f"antigravity-ru-{version}.zip"',
  'base_dir = os.path.join("resources", version)',
  'if not os.path.exists(base_dir): raise SystemExit(f"Missing {base_dir}")',
  'if os.path.exists(out_zip): os.remove(out_zip)',
  'with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:',
  '    asar_path = os.path.join(base_dir, "app.asar")',
  '    zi = zipfile.ZipInfo(f"resources/{version}/app.asar", date_time=time.localtime(os.path.getmtime(asar_path))[:6])',
  '    zi.create_system = 3',
  '    zi.external_attr = 0o100644 << 16',
  '    zi.compress_type = zipfile.ZIP_DEFLATED',
  '    with open(asar_path, "rb") as f:',
  '        zf.writestr(zi, f.read())',
  '    bundle_dir = os.path.join(base_dir, "web_bundle_ru")',
  '    for root, dirs, files in os.walk(bundle_dir):',
  '        dirs.sort()',
  '        files.sort()',
  '        for fn in files:',
  '            full = os.path.join(root, fn)',
  '            rel = os.path.relpath(full, ".").replace("\\\\", "/")',
  '            zi = zipfile.ZipInfo(rel, date_time=time.localtime(os.path.getmtime(full))[:6])',
  '            zi.create_system = 3',
  '            zi.external_attr = 0o100644 << 16',
  '            zi.compress_type = zipfile.ZIP_DEFLATED',
  '            with open(full, "rb") as f:',
  '                zf.writestr(zi, f.read())',
  'print(f"[+] Built {out_zip}: {os.path.getsize(out_zip)} bytes")'
].join('\n');

execFileSync('python', ['-c', pyScript, ROOT, ver], { stdio: 'inherit' });
