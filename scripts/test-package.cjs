const assert = require('assert');
const { execFileSync } = require('child_process');
const { mkdtempSync, mkdirSync, writeFileSync, rmSync } = require('fs');
const { tmpdir } = require('os');
const path = require('path');

const npm = process.env.npm_execpath;
assert(npm, 'Run this check with npm run test:package');
const root = path.resolve(__dirname, '..');
const temporary = mkdtempSync(path.join(tmpdir(), 'abushakir-package-'));
const runNpm = (args, cwd) => execFileSync(process.execPath, [npm, ...args], { cwd, encoding: 'utf8' });

try {
  const packed = JSON.parse(runNpm(['pack', '--ignore-scripts', '--json', '--pack-destination', temporary], root));
  const consumer = path.join(temporary, 'consumer');
  mkdirSync(consumer);
  writeFileSync(path.join(consumer, 'package.json'), JSON.stringify({ private: true }));
  runNpm(
    ['install', '--ignore-scripts', '--omit=dev', '--no-audit', '--no-fund', path.join(temporary, packed[0].filename)],
    consumer,
  );
  execFileSync(
    process.execPath,
    [
      '-e',
      `
    const assert = require('assert');
    const { EtDatetime, BahireHasab, ETC } = require('abushakir');
    const date = new EtDatetime(2016, 1, 1, 0, 0, 0, 0);
    assert.strictEqual(date.toTemporalInstant().epochMilliseconds, date.moment);
    assert.strictEqual(typeof BahireHasab, 'function');
    assert.strictEqual(typeof ETC, 'function');
  `,
    ],
    { cwd: consumer, stdio: 'inherit' },
  );
  console.log('Packed package imports successfully with production dependencies only.');
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
