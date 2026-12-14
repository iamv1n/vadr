// Run with: node --test plugins/vadr/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts');

function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vadr-'));
  execFileSync('git', ['init', '-q'], { cwd: dir });
  return dir;
}
function run(script, args, cwd) {
  const r = spawnSync('node', [path.join(SCRIPTS, script), ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}
const adr = (args, cwd) => run('adr.mjs', args, cwd);
const read = (dir, p) => fs.readFileSync(path.join(dir, p), 'utf8');
const adrFile = (dir, n) => fs.readdirSync(path.join(dir, 'documentation/adr')).find((f) => f.startsWith(n));

test('scaffold lays the structure, fills placeholders, and passes the check', () => {
  const dir = repo();
  const r = run('scaffold.mjs', ['--project', 'Demo API'], dir);
  assert.equal(r.code, 0, r.out);
  for (const p of [
    'documentation/README.md', 'documentation/adr/README.md',
    'documentation/adr/0001-record-architecture-decisions.md', 'documentation/specs/README.md',
    'documentation/specs/plans/roadmap.md', 'documentation/standards/engineering.md',
    'documentation/standards/security.md', 'documentation/standards/product.md',
    'documentation/standards/organization.md', 'documentation/templates/ADR.md',
    'documentation/templates/PRD.md', 'documentation/templates/RFC.md', 'CLAUDE.md',
  ]) assert.ok(fs.existsSync(path.join(dir, p)), p);
  assert.match(read(dir, 'documentation/README.md'), /# Demo API documentation/);
  assert.doesNotMatch(read(dir, 'documentation/adr/0001-record-architecture-decisions.md'), /\{\{/);
  assert.equal(adr(['check'], dir).code, 0);
});

test('scaffold never overwrites, and adds the CLAUDE.md section once', () => {
  const dir = repo();
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# Mine\n\nKeep me.\n');
  fs.mkdirSync(path.join(dir, 'documentation'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'documentation/README.md'), 'my readme');
  run('scaffold.mjs', ['--project', 'X'], dir);
  run('scaffold.mjs', ['--project', 'X'], dir);
  assert.equal(read(dir, 'documentation/README.md'), 'my readme');
  const claude = read(dir, 'CLAUDE.md');
  assert.match(claude, /Keep me\./);
  assert.equal(claude.match(/vadr: documentation section/g).length, 1);
});

test('scaffold --docs uses another folder name throughout', () => {
  const dir = repo();
  run('scaffold.mjs', ['--project', 'X', '--docs', 'docs'], dir);
  assert.ok(fs.existsSync(path.join(dir, 'docs/adr/README.md')));
  assert.match(read(dir, 'docs/adr/0001-record-architecture-decisions.md'), /`docs\/adr\/`/);
  assert.equal(adr(['check'], dir).code, 0);
});

test('new, accept and supersede keep files and the index in step', () => {
  const dir = repo();
  run('scaffold.mjs', ['--project', 'X'], dir);
  assert.equal(adr(['new', 'Sessions live in Postgres', '--area', 'security'], dir).code, 0);
  assert.equal(adr(['new', 'Sessions live in Redis', '--area', 'security'], dir).code, 0);
  assert.equal(adr(['next'], dir).out.trim(), '0004');

  const second = adrFile(dir, '0002');
  assert.equal(second, '0002-sessions-live-in-postgres.md');
  assert.doesNotMatch(read(dir, `documentation/adr/${second}`), /<!--/, 'guidance comment dropped');

  adr(['status', '0002', 'Accepted'], dir);
  assert.match(read(dir, `documentation/adr/${second}`), /- \*\*Decided:\*\* \d{4}-\d{2}-\d{2}/);
  adr(['status', '0002', 'Superseded', '--by', '0003'], dir);
  assert.match(read(dir, `documentation/adr/${second}`), /Superseded by \[ADR-0003\]\(0003-sessions-live-in-redis\.md\)/);
  assert.match(read(dir, 'documentation/adr/0003-sessions-live-in-redis.md'), /- \*\*Related:\*\* Supersedes ADR-0002/);
  assert.match(read(dir, 'documentation/adr/README.md'), /\| \[0002\]\([^)]+\) \| Sessions live in Postgres \| security \| Superseded by ADR-0003 \|/);

  const r = adr(['check'], dir);
  assert.equal(r.code, 0, r.out);
});

test('status keeps HTML comments in the file', () => {
  const dir = repo();
  run('scaffold.mjs', ['--project', 'X'], dir);
  adr(['new', 'A decision'], dir);
  const f = path.join(dir, 'documentation/adr', adrFile(dir, '0002'));
  fs.appendFileSync(f, '\n<!-- keep this note -->\n');
  adr(['status', '0002', 'Accepted'], dir);
  assert.match(fs.readFileSync(f, 'utf8'), /keep this note/);
});

test('check reports what drifted', () => {
  const dir = repo();
  run('scaffold.mjs', ['--project', 'X'], dir);
  fs.mkdirSync(path.join(dir, 'src'));
  fs.writeFileSync(path.join(dir, 'src/real.ts'), '');
  adr(['new', 'Something'], dir);
  const f = path.join(dir, 'documentation/adr', adrFile(dir, '0002'));
  let t = fs.readFileSync(f, 'utf8');
  t = t.replace('- **Status:** Proposed', '- **Status:** Approved')
    + '\n`src/real.ts` and `src/gone.ts` and 1783641700099-Missing.ts and ADR-0042 and [x](nowhere.md)\n';
  fs.writeFileSync(f, t);
  const r = adr(['check'], dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /status must be one of/);
  assert.match(r.out, /path does not exist: src\/gone\.ts/);
  assert.doesNotMatch(r.out, /src\/real\.ts/);
  assert.match(r.out, /file does not exist in the repository: 1783641700099-Missing\.ts/);
  assert.match(r.out, /mentions ADR-0042/);
  assert.match(r.out, /broken link: nowhere\.md/);
});

test('check catches a one-sided supersede and index drift', () => {
  const dir = repo();
  run('scaffold.mjs', ['--project', 'X'], dir);
  adr(['new', 'Old way'], dir);
  adr(['new', 'New way'], dir);
  const old = path.join(dir, 'documentation/adr', adrFile(dir, '0002'));
  fs.writeFileSync(old, fs.readFileSync(old, 'utf8').replace('- **Status:** Proposed', '- **Status:** Superseded by [ADR-0003](0003-new-way.md)'));
  const r = adr(['check'], dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /must say "Supersedes ADR-0002"/);
  assert.match(r.out, /ADR-0002 is "Proposed" in the index/);
});

const links = (args, cwd) => run('links.mjs', args, cwd);

test('links move rewrites relative links and code mentions, and reports deleted targets', () => {
  const dir = repo();
  const w = (p, t) => { fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true }); fs.writeFileSync(path.join(dir, p), t); };
  // Before: docs/auth/flow.md links to docs/api.md; src mentions docs/api.md.
  w('docs/README.md', '[flow](auth/flow.md) [api](api.md) [old](old/spec.md)\n');
  w('docs/auth/flow.md', 'See [api](../api.md).\n');
  w('docs/api.md', '# API\n');
  w('docs/old/spec.md', 'old\n');
  w('src/a.ts', '// see docs/api.md for the shapes\n');
  // Move: docs/auth → docs/specs/current/auth, docs/api.md → docs/specs/current/api.md; delete docs/old.
  fs.mkdirSync(path.join(dir, 'docs/specs/current'), { recursive: true });
  fs.renameSync(path.join(dir, 'docs/auth'), path.join(dir, 'docs/specs/current/auth'));
  fs.renameSync(path.join(dir, 'docs/api.md'), path.join(dir, 'docs/specs/current/api.md'));
  fs.rmSync(path.join(dir, 'docs/old'), { recursive: true });
  w('moves.json', JSON.stringify({ 'docs/auth': 'docs/specs/current/auth', 'docs/api.md': 'docs/specs/current/api.md', 'docs/old': null }));

  const r = links(['move', '--map', 'moves.json', '--write'], dir);
  assert.equal(r.code, 1, 'reports the deleted target');
  assert.match(r.out, /docs\/README\.md: links to deleted docs\/old\/spec\.md/);
  assert.equal(read(dir, 'docs/specs/current/auth/flow.md'), 'See [api](../api.md).\n');
  assert.match(read(dir, 'docs/README.md'), /\[flow\]\(specs\/current\/auth\/flow\.md\) \[api\]\(specs\/current\/api\.md\)/);
  assert.equal(read(dir, 'src/a.ts'), '// see docs/specs/current/api.md for the shapes\n');

  // After fixing the one deleted link, check is clean.
  w('docs/README.md', read(dir, 'docs/README.md').replace(' [old](old/spec.md)', ''));
  assert.equal(links(['check'], dir).code, 0);
});

test('links check finds broken links and ignores code blocks and comments', () => {
  const dir = repo();
  fs.writeFileSync(path.join(dir, 'a.md'), '[ok](a.md) [bad](missing.md)\n```\n[x](nope.md)\n```\n<!-- [y](nope2.md) -->\n');
  const r = links(['check'], dir);
  assert.equal(r.code, 1);
  assert.match(r.out, /a\.md: missing\.md/);
  assert.doesNotMatch(r.out, /nope/);
});

