#!/usr/bin/env node
/**
 * Palette guard — v2.102.0
 *
 * One source of colour means the source is actually enforced, not just agreed
 * on in a document. This script counts the three ways colour still leaks into
 * markup and compares the counts with a committed baseline:
 *
 *   arbitrary   Tailwind arbitrary colour values: text-[#dfbe7e], bg-[#040813]
 *   palette     raw Tailwind status hues used directly: text-emerald-400,
 *               bg-purple-500/15. These bypass the four status tokens, so a
 *               live dot and an approved badge drift apart one commit later.
 *   hex         #rrggbb literals in TS/TSX (illustration art, mostly).
 *
 * A count above the baseline fails the check, so new colour debt cannot land.
 * Lower the baseline (`--update`) whenever a file is migrated to tokens — the
 * number is a ratchet, never a budget to spend.
 *
 * Neutral families (slate/gray/zinc/neutral/stone) are deliberately allowed:
 * they are the structural ramp, not a semantic hue.
 *
 * Usage:
 *   node scripts/check-colors.mjs            # verify
 *   node scripts/check-colors.mjs --update   # rewrite the baseline
 *   node scripts/check-colors.mjs --list      # show the offending lines
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const BASELINE = path.join(ROOT, '.color-baseline.json');

const COLOR_PROPS = 'bg|text|border|from|via|to|ring|shadow|fill|stroke|decoration|outline|divide|accent|caret|placeholder';
const ARBITRARY = new RegExp(`(?:${COLOR_PROPS})-\\[#[0-9a-fA-F]{3,8}`, 'g');
const STATUS_FAMILIES = 'emerald|amber|rose|red|sky|cyan|indigo|purple|violet|green|teal|blue|yellow|lime|orange|fuchsia|pink';
const PALETTE = new RegExp(`(?:${COLOR_PROPS})-(?:${STATUS_FAMILIES})-\\d{2,3}`, 'g');
const HEX = /#[0-9a-fA-F]{6}\b/g;
const HEX_OK = /^#(?:ffffff|000000)$/i; // pure black/white are not palette decisions

const walk = (dir, out = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      walk(full, out);
    } else if (/\.(tsx?|css)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
};

const rel = (file) => path.relative(ROOT, file).replace(/\\/g, '/');
const isCss = (file) => file.endsWith('.css');

const findings = { arbitrary: [], palette: [], hex: [] };

for (const file of walk(SRC)) {
  const text = fs.readFileSync(file, 'utf8');
  text.split('\n').forEach((line, i) => {
    // Tokens themselves are allowed to name a hex; components are not.
    const css = isCss(file);
    for (const m of line.matchAll(ARBITRARY)) findings.arbitrary.push({ file, line: i + 1, token: m[0] });
    for (const m of line.matchAll(PALETTE)) findings.palette.push({ file, line: i + 1, token: m[0] });
    for (const m of line.matchAll(HEX)) {
      if (HEX_OK.test(m[0])) continue;
      if (css) continue; // the token sheet owns the only hex definitions
      findings.hex.push({ file, line: i + 1, token: m[0] });
    }
  });
}

const counts = Object.fromEntries(Object.entries(findings).map(([k, v]) => [k, v.length]));

const arg = process.argv.slice(2);
if (arg.includes('--update')) {
  const payload = {
    $comment:
      'Palette debt ceiling (v2.102.0). Counts may only go down. Regenerate with `node scripts/check-colors.mjs --update` after converting a component to tokens.',
    ...counts,
  };
  fs.writeFileSync(BASELINE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`[colors] baseline written: ${JSON.stringify(counts)}`);
  process.exit(0);
}

if (!fs.existsSync(BASELINE)) {
  console.error('[colors] no .color-baseline.json — run with --update once to record the current debt.');
  process.exit(1);
}

const baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
const regressions = [];
for (const key of Object.keys(counts)) {
  const was = Number(baseline[key] ?? 0);
  if (counts[key] > was) regressions.push({ key, was, now: counts[key] });
}

const showLines = arg.includes('--list');
const report = (key, limit) => {
  const byFile = new Map();
  for (const f of findings[key]) byFile.set(f.file, (byFile.get(f.file) ?? 0) + 1);
  const top = [...byFile.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
  for (const [file, n] of top) console.log(`    ${String(n).padStart(3)}  ${rel(file)}`);
  if (showLines) {
    for (const f of findings[key].slice(0, 40)) console.log(`      ${rel(f.file)}:${f.line}  ${f.token}`);
  }
};

const HINT = {
  arbitrary:
    'Use a token: text-theme-goldText, bg-status-success/15, text-theme-digital, or var(--gold-*) in CSS.',
  palette:
    'Status hues belong to the four semantics: status-success / status-warning / status-danger / status-info.',
  hex: 'Move the literal into src/styles/tokens.css and read it through var().',
};

if (regressions.length) {
  console.error('[colors] FAIL — palette debt grew:');
  for (const r of regressions) {
    console.error(`  ${r.key}: ${r.was} -> ${r.now} (+${r.now - r.was})  ${HINT[r.key]}`);
    report(r.key, 8);
  }
  process.exit(1);
}

const summary = Object.keys(counts)
  .map((k) => `${k} ${counts[k]}/${baseline[k] ?? 0}`)
  .join(', ');
const tightened = Object.keys(counts).filter((k) => counts[k] < (baseline[k] ?? 0));
console.log(`[colors] OK — ${summary}`);
if (showLines) {
  for (const key of Object.keys(counts)) {
    console.log(`  ${key} (${counts[key]}) — biggest files:`);
    report(key, 10);
  }
}
if (tightened.length) {
  console.log(
    `[colors] ${tightened.join(', ')} is below the ceiling; run --update to ratchet it down.`
  );
}
