---
name: spec
description: Write or update a spec in documentation/specs/ - a current spec describing what the code does today (checked against it), or a plan (PRD, RFC, roadmap item) for what is not built. Use when asked to document a feature or API, plan or design one, write user stories, update docs after a code change, or move a plan to current once it is built.
---

# Specs

`documentation/specs/README.md` lists the areas. Two halves:

| Folder | Holds | Rule |
|---|---|---|
| `specs/current/<area>/` | What the code does **today** | Every route, field and error is checked against the code; the status line says when |
| `specs/plans/<area>/` | What is **designed and not built** (or partly) | Each plan says what is built, what is left, what is undecided |

The **why** behind a lasting choice is an ADR (skill `adr`). How the team works
is in `documentation/standards/`; use its vocabulary (`product.md`).

## Pick the task

| The user wants to… | Do |
|---|---|
| Plan a new feature | §1: a PRD, then an RFC if the design needs review |
| Document something built, or update after a code change | §2 |
| A plan has been built | Move what is built into `current/` (§2), delete the PRD or RFC, update `plans/roadmap.md` |
| A document is outdated | Fix it or delete it; git keeps history. No `old/` folders |

## 1. A plan

- **PRD** (what users need): copy `documentation/templates/PRD.md` to
  `specs/plans/<area>/prd-<feature>.md`.
- **RFC** (how to build it, for review): copy `documentation/templates/RFC.md`
  to `specs/plans/<area>/rfc-<topic>.md`. Write one when the work crosses
  repositories, changes a contract, adds a new kind of table or infrastructure,
  or has two reasonable designs.
- Status header: `> **Status:** plan — not built | partly built (see §X). Checked against the code on YYYY-MM-DD.`
- Use the repository's running example (`standards/product.md`) throughout.
- Ask the user before deciding what is theirs to decide (scope, naming, who may
  do what); write their answers in with the date.
- Each lasting decision becomes a Proposed ADR (skill `adr`).
- Add the plan's items to `specs/plans/roadmap.md` (or `plans/<area>/roadmap.md`
  if the repository has one per area).

## 2. A current spec

- **Read the code first**: route handler, request and response types, business
  logic, data model, error definitions. Write only what you verified.
- Header:
  ```
  > **Status:** current — checked against the code on YYYY-MM-DD.
  > **For:** <who reads it>
  > **Decisions:** <ADR links>
  ```
- Routes in full (method and path), with the permission, request fields,
  response shape and error codes. Shapes as the code sends them.
- Where the code is wrong or inconsistent: a short **Known gaps** section with
  the ADR that covers it. Never describe a gap as intended behaviour.
- State each fact once; link to the spec or ADR that owns it.
- Code links relative to the document (`../../../src/...`); check they resolve.
- List a new file in `specs/README.md`.

## Style

Plain English, short sentences, active voice, tables for routes and fields. No
emoji, no promised dates.

## Finish

- Every relative link resolves.
- `specs/README.md` lists new files; the roadmap reflects new or finished work.
- Report what changed and which statements you corrected. Don't commit unless asked.
