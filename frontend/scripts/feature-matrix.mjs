// Feature x file matrix, built from the raw Istanbul counters in coverage-raw/<feature>/.
//
// Why functions and not lines: with eager imports, every file's top-level code runs
// on page load, so every feature "touches" every file by line count. Function calls
// and statements one feature alone runs are what tell features apart.
//
// Columns:
//   <feature>           % of the file's functions that feature called
//   features_calling    how many features called at least one function in the file
//   never_run           statements no feature ran (gaps: write a scenario or delete)
//   owned_by            statements only one feature ran (feature:count)
import fs from 'node:fs';
import path from 'node:path';

const RAW = 'coverage-raw';
const features = fs.readdirSync(RAW).filter((f) => fs.statSync(path.join(RAW, f)).isDirectory()).sort();
const files = {}; // file -> { fnTotal, stTotal, fn: {feature: Set}, st: {feature: Set} }

for (const feature of features) {
  for (const json of fs.readdirSync(path.join(RAW, feature))) {
    const cov = JSON.parse(fs.readFileSync(path.join(RAW, feature, json), 'utf8'));
    for (const [abs, c] of Object.entries(cov)) {
      const file = path.relative(process.cwd(), c.path || abs);
      const e = (files[file] ??= { fnTotal: Object.keys(c.fnMap).length, stTotal: Object.keys(c.statementMap).length, fn: {}, st: {} });
      const fn = (e.fn[feature] ??= new Set());
      const st = (e.st[feature] ??= new Set());
      for (const [id, n] of Object.entries(c.f)) if (n > 0) fn.add(id);
      for (const [id, n] of Object.entries(c.s)) if (n > 0) st.add(id);
    }
  }
}

const rows = Object.entries(files).map(([file, e]) => {
  const pct = features.map((f) => (e.fnTotal ? Math.round((100 * (e.fn[f]?.size || 0)) / e.fnTotal) : 100));
  const calling = e.fnTotal
    ? features.filter((f) => (e.fn[f]?.size || 0) > 0).length
    : features.filter((f) => (e.st[f]?.size || 0) > 0).length; // no functions: count statements
  const hitBy = {};
  for (const f of features) for (const id of e.st[f] || []) (hitBy[id] ??= []).push(f);
  const neverRun = e.stTotal - Object.keys(hitBy).length;
  const owned = {};
  for (const fs_ of Object.values(hitBy)) if (fs_.length === 1) owned[fs_[0]] = (owned[fs_[0]] || 0) + 1;
  const ownedStr = Object.entries(owned).map(([f, n]) => `${f}:${n}`).join(' ');
  return { file, pct, calling, neverRun, ownedStr, stTotal: e.stTotal };
});
// Files no feature even loaded never show up in __coverage__ (nothing imports them),
// so list them explicitly: they are the strongest dead-code candidates.
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) =>
  x.isDirectory() ? walk(path.join(d, x.name)) : /\.jsx?$/.test(x.name) ? [path.join(d, x.name)] : []);
for (const file of walk('src')) {
  if (!files[file]) rows.push({ file, pct: features.map(() => 0), calling: 0, neverRun: 'not loaded', ownedStr: '-', stTotal: '?' });
}
rows.sort((a, b) => a.calling - b.calling || (typeof b.neverRun === "number" ? b.neverRun : 1e9) - (typeof a.neverRun === "number" ? a.neverRun : 1e9) || a.file.localeCompare(b.file));

console.log(['file', ...features.map((f) => `${f} fn%`), 'features_calling', 'never_run', 'statements', 'owned_by'].join(','));
for (const r of rows) console.log([r.file, ...r.pct, r.calling, r.neverRun, r.stTotal, r.ownedStr || '-'].join(','));
