#!/usr/bin/env node
// Lay the documentation structure into a repository. No dependencies; Node 18+.
//
//   scaffold.mjs --project "<Name>" [--root <repo>] [--docs documentation] [--dry-run]
//
// Copies ../scaffold/documentation/** to <root>/<docs>/, filling {{PROJECT}} and
// {{DATE}}, and adds the documentation section to <root>/CLAUDE.md (creating it
// if missing). It never overwrites a file: existing files are listed as skipped,
// so it is safe to run on a repository that already has some of the structure.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(HERE, '..', 'scaffold');
const MARKER = '<!-- vadr: documentation section.';
const OLD_MARKERS = [];

const argv = process.argv.slice(2);
const opts = {};
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) continue;
  const key = argv[i].slice(2);
  opts[key] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
}

function gitRoot() {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return process.cwd();
  }
}

const root = path.resolve(typeof opts.root === 'string' ? opts.root : gitRoot());
const docs = typeof opts.docs === 'string' ? opts.docs.replace(/\/+$/, '') : 'documentation';
const project = typeof opts.project === 'string' ? opts.project : path.basename(root);
const dryRun = Boolean(opts['dry-run']);
const date = new Date().toISOString().slice(0, 10);

const fill = (text) =>
  text
    .replaceAll('{{PROJECT}}', project)
    .replaceAll('{{DATE}}', date)
    .replaceAll('documentation/', `${docs}/`);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const created = [];
const skipped = [];
const srcDocs = path.join(SOURCE, 'documentation');
for (const src of walk(srcDocs)) {
  const rel = path.relative(srcDocs, src);
  const dest = path.join(root, docs, rel);
  const shown = path.relative(root, dest);
  if (fs.existsSync(dest)) { skipped.push(shown); continue; }
  created.push(shown);
  if (dryRun) continue;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, fill(fs.readFileSync(src, 'utf8')));
}

// CLAUDE.md: create, or append the section once.
const claudeMd = path.join(root, 'CLAUDE.md');
const section = fill(fs.readFileSync(path.join(SOURCE, 'CLAUDE.section.md'), 'utf8'));
if (!fs.existsSync(claudeMd)) {
  created.push('CLAUDE.md');
  if (!dryRun) fs.writeFileSync(claudeMd, `# ${project}\n\n${section}`);
} else if ([MARKER, ...OLD_MARKERS].some((m) => fs.readFileSync(claudeMd, 'utf8').includes(m))) {
  skipped.push('CLAUDE.md (section already present)');
} else {
  created.push('CLAUDE.md (section appended)');
  if (!dryRun) fs.appendFileSync(claudeMd, `\n${section}`);
}

console.log(`${dryRun ? 'Would create' : 'Created'} (${created.length}):`);
for (const f of created) console.log(`  + ${f}`);
if (skipped.length) {
  console.log(`Skipped, already there (${skipped.length}):`);
  for (const f of skipped) console.log(`  = ${f}`);
}
console.log(`\nNext: fill the TAILOR sections in ${docs}/standards/, then run adr.mjs check.`);
