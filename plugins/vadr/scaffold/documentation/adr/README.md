# Architecture Decision Records

An ADR records one decision that shapes {{PROJECT}}: what was decided, why, and
what it costs. Together they answer "why is it built like this?" and list the
rules a change must keep.

Specs explain how things work and plans argue proposals at length. ADRs are
short and final: when a spec and an accepted ADR disagree, the ADR wins until a
newer ADR replaces it.

## Index

| ADR | Decision | Area | Status |
|---|---|---|---|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions as ADRs | platform | Accepted |

## Lifecycle

```
            ┌──────────► Rejected
            │
 Proposed ──┴──► Accepted ──┬──► Deprecated
                            │
                            └──► Superseded by ADR-NNNN
```

| Status | Meaning | Who moves it there |
|---|---|---|
| **Proposed** | Written up and open for discussion. The code may not follow it yet. | Anyone, in a branch |
| **Accepted** | Agreed. New code must follow it; gaps are listed in the ADR. | The owner of the area, after review |
| **Rejected** | Considered and turned down. Kept so the question isn't reopened without new facts. | Same |
| **Deprecated** | No longer applies, and nothing replaces it. | Same |
| **Superseded by ADR-NNNN** | A newer ADR replaces it. Both link to each other. | Whoever accepts the newer ADR |

Rules:

1. **One decision per ADR.** If the title needs "and", consider two.
2. **Accepted ADRs are not rewritten.** To change a decision, write a new ADR
   that supersedes or amends the old one, and update the old one's **Status**
   or **Related** line. That is the only edit an accepted decision gets.
3. **"In the code" and "Known gaps" stay current.** They point at files and list
   where the code falls short, so they change as code moves or gaps close.
   That is not a change of decision.
4. **Numbers are never reused.** A rejected or superseded ADR keeps its number.
5. **Dates.** *Decided* is when the decision was taken; *Recorded* is when the
   ADR was written.
6. **The index above matches the files.** The `adr` tool's `check` verifies
   numbering, status lines, links, cited paths and this table.

## When to write one

Write an ADR when a change:

- adds or changes how callers authenticate, or what a token, cookie or header means;
- changes who can do what, or how access is decided or cached;
- changes a contract other services or frontends rely on (API, events, shared packages);
- adds a table pattern, a database feature, a framework, or a cross-cutting module;
- accepts a known risk, or turns down a common approach on purpose.

Not for: a change that follows existing ADRs, a bug fix, a new column or component.

To write one, use the Claude Code skill `vadr:adr` (or `/vadr:new`), or copy
[../templates/ADR.md](../templates/ADR.md).

## Planning: open questions

Decisions not yet taken, each a likely ADR once settled. Proposed ADRs in the
index are decisions waiting on review. Remaining work is in
[../specs/plans/roadmap.md](../specs/plans/roadmap.md).

| Question | Where it is argued | Leaning |
|---|---|---|
| | | |
