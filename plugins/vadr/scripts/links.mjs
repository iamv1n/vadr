#!/usr/bin/env node
// Documentation links. No dependencies; Node 18+. Run inside the repository.
//
//   links.mjs check [--root r]
//       Report every relative markdown link, in any tracked or new .md file,
//       whose target does not exist. Exit 1 if any.
//
//   links.mjs move --map moves.json [--write] [--root r]
//       After moving or renaming documents: rewrite relative links in every .md
//       file, and repository-relative mentions ("documentation/old/path.md") in
//       code, config and docs, so they point at the new places. moves.json maps
//       old repo-relative paths (files or folders) to new ones, and a path to
//       null for a document that was deleted. Without --write it only reports.
//       Run it after the files have been moved.
//
// Links are resolved against the file's OLD location (where its author wrote
// them), then mapped, then made relative to its NEW location. A link that was
// written relative to the repository root, and resolves only there, is
// repaired too.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const argv = process.argv.slice(2);
const opts = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) opts[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  else positional.push(argv[i]);
}
const cmd = positional[0] ?? 'check';

const root = path.resolve(typeof opts.root === 'string' ? opts.root : (() => {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return process.cwd(); }
})());

function files() {
  try {
    return execFileSync('git', ['-C', root, 'ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 64 << 20 })
      .split('\n').filter((f) => f && fs.existsSync(path.join(root, f)));
  } catch {
    console.error('Not a git repository: run inside one, or pass --root.');
    process.exit(2);
  }
}

const LINK = /\]\(([^)\s#]+)(#[^)\s]*)?\)/g;
const external = (t) => /^([a-z][a-z0-9+.-]*:|#|\/)/i.test(t) || /[<>{}\\]|NNNN|slug\.md$/.test(t);
const posix = path.posix;

if (cmd === 'check') {
  let bad = 0;
  for (const f of files().filter((x) => x.endsWith('.md'))) {
    const text = fs.readFileSync(path.join(root, f), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/```[\s\S]*?```/g, '');
    for (const m of text.matchAll(LINK)) {
      if (external(m[1])) continue;
      const target = posix.normalize(posix.join(posix.dirname(f), decodeURI(m[1])));
      if (!fs.existsSync(path.join(root, target))) { bad++; console.log(`${f}: ${m[1]}`); }
    }
  }
  console.log(`${bad} broken link${bad === 1 ? '' : 's'}`);
  process.exit(bad ? 1 : 0);
}

if (cmd !== 'move' || typeof opts.map !== 'string') {
  console.error('usage: links.mjs check | move --map moves.json [--write]');
  process.exit(2);
}

const moves = JSON.parse(fs.readFileSync(path.resolve(opts.map), 'utf8'));
const keys = Object.keys(moves).map((k) => k.replace(/\/+$/, '')).sort((a, b) => b.length - a.length);
const norm = Object.fromEntries(Object.entries(moves).map(([k, v]) => [k.replace(/\/+$/, ''), v === null ? null : v.replace(/\/+$/, '')]));

/** old path -> new path, null if deleted, or unchanged. */
function mapPath(p) {
  for (const k of keys) {
    if (p === k || p.startsWith(k + '/')) {
      const v = norm[k];
      return v === null ? null : v + p.slice(k.length);
    }
  }
  return p;
}
/** new path -> old path, for files that moved. */
function oldPathOf(p) {
  for (const k of keys) {
    const v = norm[k];
    if (v === null) continue;
    if (p === v || p.startsWith(v + '/')) return k + p.slice(v.length);
  }
  return p;
}

const write = Boolean(opts.write);
const problems = [];
let changed = 0;
const all = files();

for (const f of all.filter((x) => x.endsWith('.md'))) {
  const oldDir = posix.dirname(oldPathOf(f));
  const newDir = posix.dirname(f);
  const before = fs.readFileSync(path.join(root, f), 'utf8');
  const after = before.replace(LINK, (whole, target, hash = '') => {
    if (external(target)) return whole;
    let abs = posix.normalize(posix.join(oldDir, decodeURI(target)));
    if (!fs.existsSync(path.join(root, mapPath(abs) ?? '')) && fs.existsSync(path.join(root, target))) abs = target;
    const mapped = mapPath(abs);
    if (mapped === null) { problems.push(`${f}: links to deleted ${abs}`); return whole; }
    if (!fs.existsSync(path.join(root, mapped))) { problems.push(`${f}: broken ${target}`); return whole; }
    const rel = posix.relative(newDir, mapped) || '.';
    return `](${encodeURI(rel)}${hash})`;
  });
  if (after !== before) { changed++; console.log(`links: ${f}`); if (write) fs.writeFileSync(path.join(root, f), after); }
}

// Repository-relative mentions anywhere (code comments, env examples, docs).
const firstSegments = [...new Set(keys.map((k) => k.split('/')[0]))].map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
if (firstSegments.length) {
  const MENTION = new RegExp(`(?<![\\w./-])((?:${firstSegments.join('|')})/[A-Za-z0-9_./-]*[A-Za-z0-9_-])`, 'g');
  for (const f of all.filter((x) => !/\.(png|jpe?g|gif|pdf|zip|ico|woff2?|lock)$/i.test(x))) {
    const before = fs.readFileSync(path.join(root, f), 'utf8');
    if (before.includes('\u0000')) continue;
    const after = before.replace(MENTION, (m) => {
      const mapped = mapPath(m);
      if (mapped === null) { problems.push(`${f}: mentions deleted ${m}`); return m; }
      return mapped;
    });
    if (after !== before) { changed++; console.log(`mentions: ${f}`); if (write) fs.writeFileSync(path.join(root, f), after); }
  }
}

console.log(`${write ? 'changed' : 'would change'} ${changed} file(s)`);
for (const p of problems) console.log(`problem  ${p}`);
process.exit(problems.length ? 1 : 0);
