---
name: adopt
description: Bring an existing repository's documentation into the vadr structure - inventory every document, sort it into current, plan or outdated, remove what is outdated (safely), move the rest into specs/current and specs/plans with every link and code comment fixed, record the decisions already in force as ADRs with their known gaps, rewrite current specs against the code, and tailor the standards. Use when the user asks to "clean up the docs", "set up ADRs for this repo", "restructure documentation", "split current and future", or to apply the vadr setup to a repository that already has documents.
---

# Adopt the structure in an existing repository

This is a long process; run it in phases,
report after each, and commit at each working step if the user wants commits.
The scripts are two levels above this skill's base directory (shown when it
loads): `<skill base>/../../scripts/` (`scaffold.mjs`, `adr.mjs`, `links.mjs`).

**Ground rules**

- Other people and Claude sessions may share this checkout. Before branching:
  `git status` and `git reflog -5 --date=iso`; if there are fresh changes you
  didn't make, ask. Work on a new branch (e.g. `docs/adr-and-specs`). Stage
  explicit paths only. Leave the user's own uncommitted changes alone; if a file
  you must edit has their changes in it, stage only your hunks (write the HEAD
  version plus your edit to a temp file, `git hash-object -w`, then
  `git update-index --cacheinfo`).
- **Deleting is the user's call.** Show the list; ask. Files git has never
  tracked can't be recovered once deleted: offer "commit them once, then delete
  in the next commit" (recoverable from history) as the default.
- **Agents' claims are leads, not facts.** Check every claim that will appear in
  an ADR or a "Known gaps" list against the code yourself before writing it.

## Phase 1: Inventory

List every document with its git state, last change and size:

```sh
for f in $(git ls-files -co --exclude-standard '*.md' '*.txt' '*.docx' '*.pdf' '*.sql' | grep -v node_modules); do
  t=$(git ls-files --error-unmatch "$f" >/dev/null 2>&1 && echo tracked || echo UNTRACKED)
  echo "$t $(git log -1 --format=%cs -- "$f") $(wc -l < "$f") $f"
done
```

Read the opening of each (status lines, dates, "proposal", "plan", "phase") and
sort them into a table for the user:

| Class | Meaning | Goes to |
|---|---|---|
| **Current** | Describes what the code does (API references, flows, environments, schema) | `specs/current/<area>/`, then rewritten (Phase 5) |
| **Plan** | Designed, not built or partly built (vision, designs, proposals, roadmaps) | `specs/plans/<area>/` |
| **Decision record** | Decision tables, "we chose X" sections | Becomes ADRs (Phase 4); the document is then removed or kept as a plan |
| **Outdated** | Superseded designs, old tickets, specs for removed features, blueprints never built | Removed (with the user's yes) |
| **Not a document** | Build logs, dumps, exported files | Removed (with the user's yes) |

Ask the user to confirm the removals and the layout, in one question each,
recommending the defaults above. Also check for a deleted-but-uncommitted
instructions file (e.g. `.github/copilot-instructions.md`): it is the user's
change; don't restore or commit it.

## Phase 2: Remove and restructure

1. With the user's choice: commit never-tracked outdated files once
   (`docs: keep the outdated documents in history before removing them`), then
   `git rm` everything outdated in one commit naming what replaces it.
2. Lay the structure: `node <skill base>/../../scripts/scaffold.mjs --project "<Name>"`
   (it skips files that exist).
3. Move the kept documents with `git mv` (plain `mv` for untracked ones) into
   `specs/current/<area>/` and `specs/plans/<area>/`, with kebab-case names.
   Write each move into a `moves.json` (old path → new path; deleted → `null`)
   in the scratchpad.
4. Fix every link and mention:
   ```sh
   node <skill base>/../../scripts/links.mjs move --map <scratchpad>/moves.json          # report
   node <skill base>/../../scripts/links.mjs move --map <scratchpad>/moves.json --write  # apply
   ```
   It rewrites markdown links and repository-relative mentions in code comments
   and config. For each "links to deleted" it reports, replace the link with
   plain text naming the commit that holds it (`git show <sha>^:<path>`).
   Then `links.mjs check` must report nothing new.
5. Rewrite `documentation/README.md` and `specs/README.md` for the real files.
6. Commit: `docs: adr/ for decisions, specs/ (current and plans) for needs and how things work`.

## Phase 3: Map the code

You need facts to write ADRs and specs. For a large repository, send read-only
agents in parallel, one per concern, each asked for facts with `file:line` and
"not found" rather than guesses:

- authentication and security (tokens, sessions, cookies, secrets at rest, rate limits, environment safety, audit);
- the API contract (prefix and versioning, envelope, pagination, errors, DTO naming, events);
- access and authorisation (guards, permission keys, scoping, caches);
- data (ORM config, migrations and their numbering, entity conventions, database features, transactions, seeding).

Verify the claims you will rely on, especially every security gap.

## Phase 4: Record decisions as ADRs

- ADR-0001 comes from the scaffold. Then one ADR per decision already in force,
  `adr.mjs new "<title>" --area <area> --status Accepted`, *Decided* from the
  plan, ticket or commit that made it (or "before YYYY-MM (recorded from the
  code)"). Typical set: service shape; realms or user types; sessions and
  tokens; token signing; secrets at rest; environment safety; the HTTP
  contract; error codes; the permission model; tenant isolation; migrations;
  audit. Plus the domain decisions specific to the repository.
- Each has **In the code** (paths `check` can verify) and honest **Known gaps**.
- Gaps that need a decision become **Proposed** ADRs (e.g. "routes without a
  declared permission are refused").
- Fill the README's open-questions table from decision tables in old plans.
- `adr.mjs check` passes. Commit: `docs(adr): N architecture decision records`.

## Phase 5: Rewrite current specs against the code

Each current spec is rewritten so every route, field, header, cookie, key and
error code is what the code does today. For several areas, run one agent per
area in parallel, each owning only its files, with these rules:

- status header `> **Status:** current — checked against the code on <date>.`, `> **For:**`, `> **Decisions:**`;
- remove history, settled design arguments, never-built features (one line "Not built: …" at most), resolved warnings;
- a **Known gaps** section for wrong or risky code, linking the ADR;
- no edits to code, no git commands, no edits outside their folder;
- report corrections, removals, and code bugs with `file:line`.

New specs for undocumented areas (a staff or admin API, testing, how access
works) belong here too. Plans get the same pass in reverse: each says what is
built, what is left, what is undecided; a `roadmap.md` lists all remaining work
(from old plans' status tables, Known gaps, Proposed ADRs), each item verified
as not done.

When the agents report code bugs, verify the serious ones and record them: in
the matching ADR's Known gaps, in `standards/security.md` §9 for security, and
in the roadmap. **Tell the user plainly about security holes**; don't fix code
unless asked.

## Phase 6: Standards, CLAUDE.md, finish

- Tailor `standards/` as in the skill `vadr:setup` §3. Engineering
  conventions come from config files and sampled modules; flag where the code
  is inconsistent and say which way new code goes.
- Update `CLAUDE.md`: commands (run each once: a typecheck command that fails on
  dead files is a trap; find the one that passes), layout, the rules with their
  ADR numbers, traps, how to work in the repository.
- Final checks: `adr.mjs check`, `links.mjs check`, the repository's typecheck
  and unit tests (comment edits can't break them, but run them).
- Commit; don't push. Report: commits, what was removed and where to recover
  it, the ADR list, what the spec rewrite corrected, and the security findings first.
