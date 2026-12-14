# Specs

What {{PROJECT}} does and how each part works, per area, in two halves:

| Folder | Holds | Rule |
|---|---|---|
| [current/](current/) | What it does **today** | Checked against the code; the status line says when. Where the code is wrong, a "Known gaps" section says so and links the ADR. |
| [plans/](plans/) | What is **designed but not built**, or partly built | Each plan says what is built, what is left and what is undecided. PRDs and RFCs from [../templates/](../templates/) go here. |

The **why** behind lasting choices is in [../adr/](../adr/README.md); how we
work is in [../standards/](../standards/). When a current spec and an accepted
ADR disagree, the ADR wins and the spec is fixed. A current spec wins over a plan.

## Current

One folder per area (`current/<area>/`). List each document here.

| Area | Document | What it is |
|---|---|---|
| | | |

## Plans

| Area | Document | What it is |
|---|---|---|
| — | [roadmap.md](plans/roadmap.md) | All remaining work in one list, with its source and state |

## Writing and updating

Use the Claude Code skill `vadr:spec`, or:

- **A current spec** starts with
  `> **Status:** current — checked against the code on YYYY-MM-DD.`, then
  `> **For:**` and `> **Decisions:**` (ADR links). Write only what you checked in
  the code. Where the code is wrong, a short **Known gaps** section with the ADR.
- **A new feature:** a PRD ([../templates/PRD.md](../templates/PRD.md)) in
  `plans/<area>/prd-<feature>.md`; an RFC ([../templates/RFC.md](../templates/RFC.md))
  if the design needs review; ADRs for lasting choices.
- **A code change:** update the current spec in the same commit.
- **Built:** move what is built into `current/`, delete the PRD or RFC, update the roadmap.
- **Outdated:** fix it or delete it. Git keeps history; no `old/` folders.
