# RFC: <How we build X>

> **Status:** Draft | In review | Accepted | Rejected | Withdrawn
> **Author:** <name>
> **Reviewers:** <names>
> **PRD:** <link, if there is one>
> **Area:** <area folder in specs/>
> **Updated:** YYYY-MM-DD

<!--
An RFC proposes HOW to build something whose design is not obvious, so others
can challenge it before code is written. Save it as
documentation/specs/plans/<area>/rfc-<topic>.md.

Write one when the work crosses repositories or services, changes a contract
others rely on (an API, events, tokens, a shared package), adds a new kind of
table or infrastructure, or has two reasonable designs. A change that follows
existing ADRs and specs needs no RFC.

When accepted: each lasting decision becomes an ADR, the work goes into
specs/plans/roadmap.md, and this RFC stays in plans until built. When built:
the behaviour goes into specs/current/ and this file is deleted (git keeps it).
-->

## 1. Summary

Three or four sentences: what changes, for whom, and the shape of the solution.

## 2. Context

What exists today, with links to the current specs and ADRs it builds on. What
the PRD asks for, if there is one. The constraints (performance, data size,
deadlines, other teams).

## 3. Proposal

The design, in enough detail to build from.

### 3.1 Behaviour
### 3.2 API or interface

Routes or functions, request and response shapes, error codes, permissions.
Follow the repository's API and error ADRs; say where you depart from them and why.

### 3.3 Data

Tables, columns, constraints, triggers, migrations in order (expand, then
contract), backfills. Or, in a frontend: state, caching, what is stored where.

### 3.4 Security

Who may call it, how data is scoped to its owner, secrets, what is audited.
Walk through how it could be abused and what stops it. Check against
documentation/standards/security.md.

### 3.5 Other repositories and services

What must change elsewhere, and the release order.

## 4. Alternatives

| Option | Pros | Cons | Why not |
|---|---|---|---|
| | | | |

## 5. Risks and rollout

What could go wrong, how we would notice, how we roll back. Flags, deploy order, data migration timing.

## 6. Testing

Tests that prove it, including the refusal cases.

## 7. Decisions this RFC makes

Each becomes an ADR when the RFC is accepted.

| Decision | ADR |
|---|---|
| | Proposed: ADR-NNNN |

## 8. Open questions

| # | Question | Recommendation | Decided |
|---|---|---|---|
| Q1 | | | |
