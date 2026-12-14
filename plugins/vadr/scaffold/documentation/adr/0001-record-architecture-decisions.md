# ADR-0001: Record architecture decisions as ADRs

- **Status:** Accepted
- **Area:** platform
- **Decided:** {{DATE}}
- **Recorded:** {{DATE}}
- **Related:** —

## Context

Decisions get spread across design documents, tickets, chat threads and code
comments. Documents describe designs that were later changed or never built,
and nobody, human or Claude, can tell which statement is still in force.

## Decision

- Decisions that shape {{PROJECT}} are recorded as ADRs in `documentation/adr/`,
  one file per decision, numbered `NNNN-slug.md`, from
  [../templates/ADR.md](../templates/ADR.md).
- Everything else (business needs, user stories, rules, APIs, data) is a spec in
  `documentation/specs/`: `current/` for what is built, `plans/` for what isn't.
  Outdated documents are deleted, not kept in `old/` folders; git keeps history.
- An accepted ADR wins over any spec or plan that disagrees with it.
- Decisions change only through a new ADR that supersedes or amends the old one.
- The lifecycle and rules are in [README.md](README.md). Claude Code follows
  them through the `vadr:adr` skill.
- Each ADR lists where it lives in the code and where the code falls short
  ("Known gaps"), so it doubles as a checklist for review.

## Consequences

- One place answers "why is it like this?" and "what must a change keep?".
- Changes listed under "When to write one" in the README need an ADR, which is extra work.

## Alternatives considered

| Option | Why not |
|---|---|
| Decision tables inside each plan | Plans go stale as a whole; nobody can tell which rows still hold |
| A wiki outside the repository | Drifts from the code; not reviewed with the change that breaks it |

## In the code

- `documentation/adr/`, `documentation/templates/ADR.md`.

## References

- Michael Nygard, "Documenting Architecture Decisions" (2011).
