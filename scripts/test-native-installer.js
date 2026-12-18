#!/usr/bin/env node
'use strict';
// Run only against an expendable copy of verified stock 2.42.0 resources.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fixture = process.argv[2] && fs.realpathSync(process.argv[2]);
if (!fixture || !path.basename(fixture).startsWith('fixture-') ||
    !path.basename(path.dirname(fixture)).startsWith('Dot-AGY-2420')) {
  throw new Error('Provide an expendable fixture-* directory under Dot-AGY-2420 in the Windows temp directory.');
}
const worker = process.argv[3] ? path.resolve(process.argv[3]) : path.join(__dirname, 'install-native-2.42.0.js');
const native = require(worker);
const catalog = process.argv[4] ? path.resolve(process.argv[4]) : path.join(__dirname, '..', 'langs', 'ru', 'native-2.42.0.json');
const res = path.join(fixture,'resources');
const asar = path.join(res,'app.asar');
const stock = fs.readFileSync(asar);
const exe = path.join(fixture,'Antigravity.exe');
const base = path.join(res,'web_bundle_ru');
const backup = path.join(res,'app.asar.native-2.42.0.original');
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const originalHash = 'bbf8e02cfd449ce29ea0f3276dfc536150321ea5c385bf1d95a436a464961d05';
const installedHash = 'b2118b5ca4f7d1459b6902682d4a9b08633e7c750d446e67b3fe0281b3cd2eaa';
const install = () => native.installOrRestore(fixture,catalog,'install','ru');
const uninstall = () => native.installOrRestore(fixture,catalog,'uninstall');
function assertStock() { assert.equal(digest(fs.readFileSync(asar)), originalHash); }
assertStock();
assert(!fs.existsSync(base) && !fs.existsSync(backup), 'Fixture must initially be clean');

fs.mkdirSync(base);
const foreign = path.join(base,'foreign.txt');
fs.writeFileSync(foreign, 'do not delete');
assert.throws(install, /does not belong/);
assert.equal(fs.readFileSync(foreign,'utf8'),'do not delete');
fs.unlinkSync(foreign);
fs.rmdirSync(base);
assertStock();

fs.writeFileSync(asar, Buffer.from('unsupported'));
assert.throws(install, /not verified stock/);
assert.equal(fs.readFileSync(asar,'utf8'),'unsupported');
fs.writeFileSync(asar,stock);
assertStock();

const oldWrite = fs.writeFileSync;
try {
  fs.writeFileSync = (filename, ...args) => {
    if (path.basename(filename) === 'verified-original.asar') {
      oldWrite(filename, 'partial write', {flag:'wx'});
      throw new Error('injected partial backup failure');
    }
    return oldWrite(filename, ...args);
  };
  assert.throws(install, /injected partial backup failure/);
} finally { fs.writeFileSync = oldWrite; }
assertStock();
assert(!fs.existsSync(base) && !fs.existsSync(backup), 'Partial failure leaked app artifacts');

const oldRename = fs.renameSync;
try {
  fs.renameSync = (from, to) => {
    if (path.basename(from)==='next.asar') throw new Error('injected replace failure');
    return oldRename(from,to);
  };
  assert.throws(install, /injected replace failure/);
} finally { fs.renameSync = oldRename; }
assertStock();
assert(!fs.existsSync(base) && !fs.existsSync(backup), 'Replace failure leaked app artifacts');

install();
assert.equal(digest(fs.readFileSync(asar)), installedHash);
assert.equal(digest(fs.readFileSync(backup)), originalHash);
const meta = JSON.parse(fs.readFileSync(path.join(base,'meta.json')));
assert.equal(meta.version, '2.42.0');
assert.equal(meta.lang, 'ru');
const ru = JSON.parse(fs.readFileSync(path.join(base,'i18n','ru.json')));
assert.equal(ru['7707103414423481088'].message,'Предпочтения');
const extra = path.join(base, 'user-added-file.txt');
fs.writeFileSync(extra, 'leave unchanged');
assert.throws(uninstall,/unknown or modified files/);
assert.equal(fs.readFileSync(extra,'utf8'),'leave unchanged');
fs.unlinkSync(extra);
native.installOrRestore(fixture,catalog,'install','de');
assert.equal(JSON.parse(fs.readFileSync(path.join(base,'meta.json'))).lang,'de');
uninstall();
assertStock();
assert(!fs.existsSync(base));
assert.equal(digest(fs.readFileSync(backup)),originalHash);
assert.equal(digest(fs.readFileSync(exe)), 'f9287a7e2f7e3b2f9466feaa93882bbd371579762472a4dce72ba90e037035db');
console.log('PASS: foreign bundle preserved, invalid ASAR rejected, partial backup and replace failures rolled back, exact package installed, modified owned bundle preserved, locale updated and standard uninstall restored stock.');
