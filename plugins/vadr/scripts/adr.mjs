#!/usr/bin/env node
// ADR helper. No dependencies; Node 18 or later. Run from anywhere inside the repository.
//
//   adr.mjs list                                   number, status and title of every ADR
//   adr.mjs next                                   the next free number
//   adr.mjs new "<decision as a sentence>" [--area <area>] [--status Proposed|Accepted]
//                                                  create NNNN-slug.md from the template and add its index row
//   adr.mjs status <NNNN> <Proposed|Accepted|Rejected|Deprecated>
//   adr.mjs status <NNNN> Superseded --by <MMMM>   set a status in the file and the index (both directions for Superseded)
//   adr.mjs check                                  validate the folder; exit 1 on any error
//
// Options: --dir <adr folder> (default: the first of documentation/adr, docs/adr,
// doc/adr, adr that exists), --root <repository root> (default: git top level).
//
// `check` enforces: file names NNNN-kebab.md; "# ADR-NNNN: " titles; one valid
// status line; Recorded date; Context, Decision and Consequences sections;
// superseded links in both directions; every ADR-NNNN mentioned exists; every
// repository path in backticks and every relative link resolves; every bare
// file name like `1783641700010-OrgStructureIntegrity.ts` exists in the
// repository; and the README index lists each ADR with the same status.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FILE = /^(\d{4})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const STATUS_LINE = /^- \*\*Status:\*\* (.*)$/m;
const STATUS = /^(Proposed|Accepted|Rejected|Deprecated|Superseded by \[ADR-(\d{4})\]\((\d{4}-[a-z0-9-]+\.md)\))\s*$/;
const REQUIRED = ['## Context', '## Decision', '## Consequences'];
const SIMPLE_STATUSES = ['Proposed', 'Accepted', 'Rejected', 'Deprecated'];

// ── arguments ────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const opts = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) opts[argv[i].slice(2)] = argv[i + 1]?.startsWith('--') ? true : argv[++i] ?? true;
  else positional.push(argv[i]);
}
const cmd = positional.shift() ?? 'check';

function fail(message, code = 2) {
  console.error(message);
  process.exit(code);
}

// ── locating things ──────────────────────────────────────────────────────────
function repoRoot() {
  if (opts.root) return path.resolve(opts.root);
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return process.cwd();
  }
}
const root = repoRoot();

function adrDir() {
  if (opts.dir) return path.resolve(opts.dir);
  for (const c of ['documentation/adr', 'docs/adr', 'doc/adr', 'adr']) {
    if (fs.existsSync(path.join(root, c))) return path.join(root, c);
  }
  return null;
}
const dir = adrDir();
if (!dir && cmd !== 'help') fail(`No ADR folder found under ${root}. Pass --dir, or set one up (run /vadr:setup).`);

/** The repository's template if it has one, else the plugin's. */
function templatePath() {
  const docsRoot = path.dirname(dir);
  for (const c of [path.join(docsRoot, 'templates', 'ADR.md'), path.join(dir, 'template.md')]) {
    if (fs.existsSync(c)) return c;
  }
  return path.join(HERE, '..', 'scaffold', 'documentation', 'templates', 'ADR.md');
}

/** Every file git knows about (tracked or untracked, not ignored), for bare-name lookups. */
let repoFiles;
function repoFileNames() {
  if (repoFiles) return repoFiles;
  repoFiles = new Set();
  try {
    const out = execFileSync('git', ['-C', root, 'ls-files', '--cached', '--others', '--exclude-standard'], {
      encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'],
    });
    for (const line of out.split('\n')) if (line) repoFiles.add(path.basename(line));
  } catch {
    /* not a git repository: bare names can't be checked */
  }
  return repoFiles;
}

const today = () => new Date().toISOString().slice(0, 10);
const slugify = (s) => s.toLowerCase().replace(/[`'".,:;!?()[\]{}]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 8).join('-');

// ── reading ADRs ─────────────────────────────────────────────────────────────
function load() {
  return fs
    .readdirSync(dir)
    .filter((f) => FILE.test(f))
    .sort()
    .map((file) => {
      // `raw` is written back on edits; `text` drops HTML comments (guidance,
      // not content) so the checks ignore what they say.
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const text = raw.replace(/<!--[\s\S]*?-->/g, '');
      const number = file.slice(0, 4);
      const titleMatch = text.match(/^# ADR-(\d{4}): (.+)$/m);
      const rawStatus = (text.match(STATUS_LINE) || [])[1]?.trim();
      const s = rawStatus?.match(STATUS);
      const status = s ? (s[2] ? `Superseded by ADR-${s[2]}` : s[1]) : null;
      return {
        file, raw, text, number, rawStatus, status,
        title: titleMatch?.[2] ?? '', titleNumber: titleMatch?.[1],
        supersededBy: s?.[2], supersededFile: s?.[3],
      };
    });
}

function readme() {
  const p = path.join(dir, 'README.md');
  return fs.existsSync(p) ? { p, text: fs.readFileSync(p, 'utf8') } : null;
}

// ── commands ─────────────────────────────────────────────────────────────────
function list(adrs) {
  for (const a of adrs) console.log(`${a.number}  ${(a.status ?? '?').padEnd(24)}  ${a.title}`);
}

function nextNumber(adrs) {
  return String(adrs.length ? Number(adrs[adrs.length - 1].number) + 1 : 1).padStart(4, '0');
}

function create(adrs) {
  const title = positional.join(' ').trim();
  if (!title) fail('usage: adr.mjs new "<decision as a sentence>" [--area <area>] [--status Proposed|Accepted]');
  const status = opts.status ?? 'Proposed';
  if (!['Proposed', 'Accepted'].includes(status)) fail('--status is Proposed or Accepted');
  const area = typeof opts.area === 'string' ? opts.area : '—';
  const number = nextNumber(adrs);
  const file = `${number}-${slugify(title)}.md`;
  let text = fs.readFileSync(templatePath(), 'utf8');
  text = text
    .replace(/^# ADR-NNNN: .*$/m, `# ADR-${number}: ${title}`)
    .replace(/^- \*\*Status:\*\* .*$/m, `- **Status:** ${status}`)
    .replace(/^- \*\*Area:\*\* .*$/m, `- **Area:** ${area}`)
    .replace(/^- \*\*Decided:\*\* .*$/m, `- **Decided:** ${status === 'Accepted' ? today() : '—'}`)
    .replace(/^- \*\*Recorded:\*\* .*$/m, `- **Recorded:** ${today()}`)
    .replace(/\n<!--[\s\S]*?-->\n/, '\n'); // drop the template's guidance comment
  fs.writeFileSync(path.join(dir, file), text);
  const r = readme();
  if (r) {
    const row = `| [${number}](${file}) | ${title} | ${area} | ${status} |`;
    const lines = r.text.split('\n');
    let last = -1;
    lines.forEach((l, i) => { if (/^\| \[\d{4}\]\(/.test(l)) last = i; });
    if (last === -1) {
      const header = lines.findIndex((l) => /^\|\s*ADR\s*\|/.test(l));
      if (header !== -1) last = header + 1; // after the separator row
    }
    if (last !== -1) {
      lines.splice(last + 1, 0, row);
      fs.writeFileSync(r.p, lines.join('\n'));
    } else {
      console.log(`warning  README.md has no index table; add: ${row}`);
    }
  }
  console.log(path.relative(root, path.join(dir, file)));
}

function setStatus(adrs) {
  const [num, value] = positional;
  const a = adrs.find((x) => x.number === num);
  if (!a) fail(`No ADR ${num}`);
  let fileStatus;
  let indexStatus;
  if (value === 'Superseded') {
    const by = adrs.find((x) => x.number === opts.by);
    if (!by) fail('usage: adr.mjs status <NNNN> Superseded --by <MMMM> (an existing ADR)');
    if (by.number === a.number) fail('An ADR cannot supersede itself');
    fileStatus = `Superseded by [ADR-${by.number}](${by.file})`;
    indexStatus = `Superseded by ADR-${by.number}`;
    if (!new RegExp(`Supersedes ADR-${a.number}\\b`).test(by.text)) {
      const updated = by.raw.replace(/^- \*\*Related:\*\* (.*)$/m, (_, rel) =>
        `- **Related:** ${rel.trim() === '—' ? '' : rel.trim() + '; '}Supersedes ADR-${a.number}`);
      fs.writeFileSync(path.join(dir, by.file), updated);
    }
  } else if (SIMPLE_STATUSES.includes(value)) {
    fileStatus = indexStatus = value;
  } else {
    fail(`Status must be one of ${SIMPLE_STATUSES.join(', ')} or Superseded --by NNNN`);
  }
  let text = a.raw.replace(STATUS_LINE, `- **Status:** ${fileStatus}`);
  if (value === 'Accepted') text = text.replace(/^- \*\*Decided:\*\* —\s*$/m, `- **Decided:** ${today()}`);
  fs.writeFileSync(path.join(dir, a.file), text);
  const r = readme();
  if (r) {
    const updated = r.text
      .split('\n')
      .map((l) => {
        if (!l.startsWith(`| [${a.number}](`)) return l;
        const cells = l.split('|');
        cells[cells.length - 2] = ` ${indexStatus} `;
        return cells.join('|');
      })
      .join('\n');
    fs.writeFileSync(r.p, updated);
  }
  console.log(`ADR-${a.number}: ${indexStatus}`);
}

function check(adrs) {
  const errors = [];
  const warnings = [];
  const err = (f, m) => errors.push(`${f}: ${m}`);
  const byNumber = new Map(adrs.map((a) => [a.number, a]));
  const topLevel = new Set(fs.readdirSync(root));

  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith('.md') && !FILE.test(f) && !['README.md', 'template.md'].includes(f)) {
      err(f, 'file name must be NNNN-kebab-case.md');
    }
  }

  const seen = new Set();
  adrs.forEach((a, i) => {
    if (seen.has(a.number)) err(a.file, `number ${a.number} is used twice`);
    seen.add(a.number);
    const expected = String(i + 1).padStart(4, '0');
    if (a.number !== expected) warnings.push(`${a.file}: expected ${expected} here (gap or reorder)`);
    if (a.titleNumber !== a.number) err(a.file, `title must start "# ADR-${a.number}: "`);
    if (!a.status) err(a.file, `status must be one of ${SIMPLE_STATUSES.join(', ')} or "Superseded by [ADR-NNNN](NNNN-slug.md)"; found "${a.rawStatus ?? 'nothing'}"`);
    for (const h of REQUIRED) if (!a.text.includes(`\n${h}\n`)) err(a.file, `missing section "${h}"`);
    if (!/^- \*\*Recorded:\*\* \d{4}-\d{2}-\d{2}/m.test(a.text)) err(a.file, 'missing "- **Recorded:** YYYY-MM-DD"');
    if (a.status === 'Accepted' && /^- \*\*Decided:\*\* —/m.test(a.text)) warnings.push(`${a.file}: Accepted but Decided is "—"`);

    if (a.supersededBy) {
      const target = byNumber.get(a.supersededBy);
      if (!target) err(a.file, `superseded by ADR-${a.supersededBy}, which does not exist`);
      else {
        if (target.file !== a.supersededFile) err(a.file, `superseded link should point to ${target.file}`);
        if (!new RegExp(`Supersedes ADR-${a.number}\\b`).test(target.text)) err(target.file, `must say "Supersedes ADR-${a.number}" on its Related line`);
      }
    }
    for (const m of a.text.matchAll(/ADR-(\d{4})/g)) {
      if (!byNumber.has(m[1])) err(a.file, `mentions ADR-${m[1]}, which does not exist`);
    }
    // Repository paths in backticks: only those under a real top-level entry.
    for (const m of a.text.matchAll(/`([A-Za-z0-9_.@-]+\/[^`\s]*)`/g)) {
      const p = m[1].replace(/:\d+(-\d+)?$/, '').replace(/[.,;]$/, '');
      if (!topLevel.has(p.split('/')[0]) || /[<>*{}]|NNN/.test(p)) continue;
      if (!fs.existsSync(path.join(root, p))) err(a.file, `path does not exist: ${p}`);
    }
    // Bare file names with a long numeric prefix (migrations and the like).
    const names = repoFileNames();
    if (names.size) {
      for (const m of a.text.matchAll(/(?<![\w/])(\d{8,}-[A-Za-z0-9_-]+\.[a-z]{1,4})\b/g)) {
        if (!names.has(m[1])) err(a.file, `file does not exist in the repository: ${m[1]}`);
      }
    }
    for (const m of a.text.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z]+:/.test(m[1]) || /NNNN|MMMM/.test(m[1])) continue;
      if (!fs.existsSync(path.join(dir, decodeURI(m[1])))) err(a.file, `broken link: ${m[1]}`);
    }
  });

  const r = readme();
  if (!r) {
    warnings.push('README.md: no index (create one with /vadr:setup)');
  } else {
    for (const a of adrs) {
      const row = r.text.split('\n').find((l) => l.startsWith(`| [${a.number}](${a.file})`));
      if (!row) { err('README.md', `index has no row "| [${a.number}](${a.file}) | …"`); continue; }
      const cells = row.split('|').map((c) => c.trim());
      const indexStatus = cells[cells.length - 2];
      if (a.status && indexStatus !== a.status) err('README.md', `ADR-${a.number} is "${indexStatus}" in the index, "${a.status}" in the file`);
    }
    for (const m of r.text.matchAll(/^\| \[(\d{4})\]\(([^)]+)\)/gm)) {
      if (!byNumber.has(m[1])) err('README.md', `index lists ADR-${m[1]}, which has no file`);
    }
  }

  for (const w of warnings) console.log(`warning  ${w}`);
  for (const e of errors) console.log(`error    ${e}`);
  console.log(`${adrs.length} ADRs, ${errors.length} errors, ${warnings.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}

// ── dispatch ─────────────────────────────────────────────────────────────────
const adrs = dir ? load() : [];
switch (cmd) {
  case 'list': list(adrs); break;
  case 'next': console.log(nextNumber(adrs)); break;
  case 'new': create(adrs); break;
  case 'status': setStatus(adrs); break;
  case 'check': check(adrs); break;
  default:
    fail('usage: adr.mjs list | next | new "<title>" [--area a] [--status s] | status <NNNN> <Status> [--by MMMM] | check  [--dir d] [--root r]');
}
