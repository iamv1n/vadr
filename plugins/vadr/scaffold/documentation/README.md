# {{PROJECT}} documentation

| Folder | Answers | Start with |
|---|---|---|
| [standards/](standards/) | **How we work** and the bar every change meets | [engineering](standards/engineering.md) (coding conventions), [security](standards/security.md), [product](standards/product.md) (principles, vocabulary, idea to built), [organization](standards/organization.md) (repositories, decisions, git, releases) |
| [adr/](adr/README.md) | **Why** it is built this way: one decision per file | [adr/README.md](adr/README.md): the index, the lifecycle, open questions |
| [specs/current/](specs/current/) | **What it does today**, per area, checked against the code | [specs/README.md](specs/README.md) |
| [specs/plans/](specs/plans/) | **What is designed but not built**: PRDs, RFCs, the roadmap | [specs/plans/roadmap.md](specs/plans/roadmap.md) |
| [templates/](templates/) | Starting points | [PRD](templates/PRD.md) (need), [RFC](templates/RFC.md) (design), [ADR](templates/ADR.md) (decision) |

A feature moves **PRD → RFC → ADRs → build → current spec**
([standards/product.md](standards/product.md)). When documents disagree, an
accepted ADR wins, then the current spec; plans are proposals.

Outdated documents are deleted, not archived: git keeps the history.
