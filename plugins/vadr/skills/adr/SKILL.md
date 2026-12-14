---
name: adr
description: Create, accept, reject, supersede and deprecate Architecture Decision Records, keep their index in step, and check a change against the accepted ones. Use when the user asks to record, propose or change a decision ("write an ADR for…", "we decided…", "make this a decision", "accept ADR-0023"), when a change alters authentication, tokens, access, a contract other services rely on, a table pattern or a cross-cutting module, or when asked whether a change breaks an existing decision.
---

# Architecture Decision Records

ADRs live in the repository's `documentation/adr/` (or `docs/adr/`), one decision
per file, with an index and the lifecycle rules in its `README.md`. Read that
README once per session before writing.

If the repository has no ADR folder, use the skill `vadr:setup` (new
repository) or `vadr:adopt` (existing documents) first.

The helper script ships with this plugin, two levels above this skill's base
directory (shown when the skill loads). Run it from inside the repository:

```sh
node <skill base>/../../scripts/adr.mjs list
node <skill base>/../../scripts/adr.mjs next
node <skill base>/../../scripts/adr.mjs new "<decision as a sentence>" --area <area> [--status Accepted]
node <skill base>/../../scripts/adr.mjs status <NNNN> Accepted|Rejected|Deprecated|Proposed
node <skill base>/../../scripts/adr.mjs status <NNNN> Superseded --by <MMMM>
node <skill base>/../../scripts/adr.mjs check        # must pass before you finish
```

`new` creates the file from the repository's `documentation/templates/ADR.md`
(or the plugin's) and adds its index row. `status` updates the file, the index,
and for Superseded both ADRs. `check` validates names, statuses, sections,
supersede links, ADR mentions, every cited repository path and file name, links,
and the index. `--dir` and `--root` override the folders it finds.

## Pick the task

| The user wants to… | Do |
|---|---|
| Record or propose a decision | §1 |
| Accept or reject a proposal | §2 |
| Replace or narrow an accepted decision | §3 |
| Retire a decision whose feature is gone | §2 with `Deprecated` |
| Know whether a change is allowed | §4 |
| Fix paths or gaps after code moved | §5 |

## 1. New ADR

1. **Is it a decision?** It chooses between real alternatives and binds future
   work. A bug fix, a change that follows existing ADRs, or a new column is not
   an ADR. Search first: `adr.mjs list`, and grep the folder for the topic. If an
   ADR covers it, this is §3.
2. **Gather facts from the code**, not from memory or old documents. Every path
   you cite under "In the code" must exist; `check` verifies it.
3. `adr.mjs new "<title>" --area <area>`. The title is the decision as a
   sentence: "Refresh tokens rotate on every use".
4. **Status:** leave `Proposed` unless the user says it is already agreed, or
   you are recording a decision already in force in the code (then
   `--status Accepted`, and *Decided* says where it came from, e.g.
   "before 2026-12 (recorded from the code)"). Only the user accepts a new
   proposal; never mark your own proposal Accepted.
5. Fill **Context** (forces, one concrete example), **Decision** (active voice,
   rules as a short list), **Consequences** (costs and traps), **Alternatives
   considered** (a table of real options), **In the code** (paths in backticks)
   and **Known gaps** (where the code doesn't follow it yet).
6. Add "See ADR-NNNN" to the **Related** line of ADRs it touches, and link it
   from the specs it governs.
7. `adr.mjs check`.

## 2. Change status

Only on the user's word: `adr.mjs status <NNNN> <Status>`. Accepting sets
*Decided* to today if it was "—". On Accepted, make sure each Known gap is real
and every cited path exists. Never delete a rejected or deprecated ADR; numbers
are never reused.

## 3. Supersede or amend

An accepted ADR's Context, Decision and Consequences are never rewritten.

- **Replaces it entirely:** `new` for the replacement, then
  `status <OLD> Superseded --by <NEW>` (writes "Supersedes ADR-OLD" on the new one).
- **Changes part of it:** `new` with "Amends ADR-OLD" on its Related line, and
  add "Amended by ADR-NEW" to the old one's Related line. The old one stays Accepted.

## 4. Check a change against the ADRs

1. List the areas the change touches and read the accepted ADRs in them.
2. For each: follows it, breaks it, or closes one of its Known gaps. Quote the
   rule it breaks.
3. If it breaks an accepted ADR, don't edit the ADR to match. Tell the user;
   either change the code or propose a superseding ADR (§3).
4. If it closes a Known gap, remove the gap (§5).

## 5. Keep "In the code" current

When code moves or a gap closes, edit only **In the code** and **Known gaps**;
that is not a change of decision. `check` reports paths and files that no
longer exist.

## Style

Plain English, short sentences, active voice, one decision per file (if the
title needs "and", consider two). Repository-relative paths in backticks so
`check` can verify them. No emoji. Don't commit unless the user asked.

## Finish

`adr.mjs check` passes. Report the ADR number, title and status, and the ADRs
and specs you linked or changed.
