const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ver = process.argv[2] || '2.39.0';

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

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

const targets = [
  { key: 'zip', rel: `antigravity-ru-${ver}.zip` },
  { key: 'asar', rel: `resources/${ver}/app.asar` },
  { key: 'main', rel: `resources/${ver}/web_bundle_ru/main.js` },
  { key: 'engine', rel: `resources/${ver}/web_bundle_ru/i18n-engine.js` },
];

const shaLines = [];
const shaMap = {};
for (const { key, rel } of targets) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const h = sha256File(full);
  shaMap[key] = h;
  shaLines.push(`${h}  ${rel}`);
}

const shaPath = path.join(ROOT, `antigravity-ru-${ver}.sha256`);
fs.writeFileSync(shaPath, shaLines.join('\n') + '\n', 'utf8');
console.log(`[+] Wrote antigravity-ru-${ver}.sha256 (${shaLines.length} entries)`);

const versionsPath = path.join(ROOT, 'versions.json');
if (fs.existsSync(versionsPath)) {
  try {
    const vj = JSON.parse(fs.readFileSync(versionsPath, 'utf8'));
    if (vj.latestVersion === ver) {
      vj.sha256 = shaMap;
      fs.writeFileSync(versionsPath, JSON.stringify(vj, null, 2) + '\n', 'utf8');
      console.log(`[+] Updated versions.json sha256 for ${ver}`);
    }
  } catch (err) {
    console.warn('[!] Failed to update versions.json sha256:', err.message);
  }
}
