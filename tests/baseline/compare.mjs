// Phase 0 gate: prove that a capture shows no visible change against the baseline
// (docs/REVAMP_PLAN.md, §5 exit criteria).
//
//   node tests/baseline/compare.mjs [before-dir] [after-dir]
//   # defaults: docs/baseline docs/baseline/after-cleanup
//
// Screenshots: byte-identical files pass. Files whose bytes differ are decoded and compared
// pixel by pixel, and the bounding box of the changed pixels is reported.
// axe: the violated rules and their target selectors must be identical.
// Exits 1 on any difference or missing file.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [before = 'docs/baseline', after = 'docs/baseline/after-cleanup'] = process.argv.slice(2);
let failures = 0;
const fail = (message) => {
  failures += 1;
  console.log(`FAIL ${message}`);
};

const loadPng = () => {
  // pngjs, as bundled inside Playwright (not a public API; used only when bytes differ).
  const require = createRequire(import.meta.url);
  return require(path.resolve('node_modules/playwright-core/lib/utilsBundle.js')).PNG;
};

const screens = fs.readdirSync(path.join(before, 'screens')).filter((f) => f.endsWith('.png')).sort();
for (const file of screens) {
  const a = path.join(before, 'screens', file);
  const b = path.join(after, 'screens', file);
  if (!fs.existsSync(b)) {
    fail(`${file}: missing in ${after}/screens`);
    continue;
  }
  const bytesA = fs.readFileSync(a);
  const bytesB = fs.readFileSync(b);
  if (bytesA.equals(bytesB)) continue;

  const PNG = loadPng();
  const A = PNG.sync.read(bytesA);
  const B = PNG.sync.read(bytesB);
  if (A.width !== B.width || A.height !== B.height) {
    fail(`${file}: size ${A.width}x${A.height} became ${B.width}x${B.height}`);
    continue;
  }
  let changed = 0;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -1, -1];
  for (let i = 0; i < A.data.length; i += 4) {
    if (A.data.readUInt32BE(i) !== B.data.readUInt32BE(i)) {
      changed += 1;
      const p = i / 4;
      const x = p % A.width;
      const y = Math.floor(p / A.width);
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    }
  }
  if (changed) fail(`${file}: ${changed} pixels differ within ${x0},${y0} to ${x1},${y1}`);
}

const axeFiles = fs.readdirSync(path.join(before, 'axe')).filter((f) => f.endsWith('.json')).sort();
const signature = (file) =>
  JSON.stringify(
    JSON.parse(fs.readFileSync(file, 'utf8')).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
for (const file of axeFiles) {
  const b = path.join(after, 'axe', file);
  if (!fs.existsSync(b)) {
    fail(`${file}: missing in ${after}/axe`);
    continue;
  }
  if (signature(path.join(before, 'axe', file)) !== signature(b)) fail(`${file}: axe violations differ`);
}

console.log(
  failures
    ? `${failures} difference(s) found.`
    : `No difference: ${screens.length} screenshots pixel-identical, ${axeFiles.length} axe results identical.`,
);
process.exit(failures ? 1 : 0);
