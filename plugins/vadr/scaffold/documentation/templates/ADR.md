# ADR-NNNN: <A decision, stated as a sentence>

- **Status:** Proposed
- **Area:** security | api | access | data | platform | frontend | product
- **Decided:** —
- **Recorded:** YYYY-MM-DD
- **Related:** —

<!--
Write the title as the decision itself: "Refresh tokens rotate on every use",
not "Refresh token handling".

Status is one of: Proposed, Accepted, Rejected, Deprecated,
Superseded by [ADR-NNNN](NNNN-slug.md). Change it with
`adr.mjs status`, which also updates the index.

Related links other ADRs with a verb: "Amends ADR-NNNN", "Amended by ADR-NNNN",
"Supersedes ADR-NNNN", "See ADR-NNNN".

Save as documentation/adr/NNNN-short-kebab-title.md, or let
`adr.mjs new "<title>"` create it and its index row.
-->

## Context

What forces are at play: the problem, the constraints, what made this a decision
rather than an obvious default. Use a concrete example where one helps. Keep it
to what a reader needs to judge the decision.

## Decision

What we do, in the active voice: "The API signs tokens with Ed25519." Put the
rules a contributor must follow as a short list.

## Consequences

What becomes easier, what becomes harder, and what we accept as the cost.
Include the consequences someone will trip over later.

## Alternatives considered

| Option | Why not |
|---|---|
| | |

## In the code

Where the decision lives, so it can be checked: files, tests, migrations, as
repository-relative paths in backticks (`src/auth/session.service.ts`), which
`adr.mjs check` verifies. This section may be kept current as code moves; the
decision above may not.

**Known gaps:** places where the code does not yet follow the decision, if any.

## References

Specs, plans, tickets.
