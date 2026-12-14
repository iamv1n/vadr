# vadr

A documentation system for Claude Code. It gives every repository the
same structure, keeps Architecture Decision Records honest with a checker, and
sets the whole thing up in a new repository or adopts it in an existing one.

```
documentation/
  standards/       how we work: engineering (coding conventions), security, product, organization
  adr/             why: one decision per file, README with index, lifecycle and open questions
  specs/current/   what the code does today, per area, checked against the code
  specs/plans/     what is designed and not built: PRDs, RFCs, roadmap.md
  templates/       PRD.md, RFC.md, ADR.md
```

A feature moves **PRD → RFC → ADRs → build → current spec**. An accepted ADR
wins over a spec; a current spec wins over a plan. Outdated documents are
deleted, not archived.

## Skills

| Skill | Use it to |
|---|---|
| `vadr:setup` | Lay the structure into a new repository and tailor the standards to its tooling |
| `vadr:adopt` | Bring an existing repository's documents into the structure: inventory, remove outdated (safely), move, fix links, record decisions as ADRs, rewrite current specs against the code |
| `vadr:adr` | Propose, accept, reject, supersede, deprecate; check a change against the accepted ADRs |
| `vadr:spec` | Write or update a current spec or a plan (PRD, RFC, roadmap) |

Claude picks the skill from what you ask ("set up ADRs in this repo", "we
decided to move sessions to Redis", "is this branch OK with our ADRs?"), or you
can name it.

## Commands

| Command | Does |
|---|---|
| `/vadr:new <decision>` | Propose a new ADR |
| `/vadr:check` | Validate the ADR folder and every documentation link |
| `/vadr:review [base]` | Check this branch's changes against the accepted ADRs and the security checklist |

## Scripts

Plain Node (18+), no dependencies, in `scripts/`. The skills run them; you can too.

```sh
node scripts/scaffold.mjs --project "<Name>" [--docs docs] [--dry-run]   # lay the structure; never overwrites
node scripts/adr.mjs list | next | check
node scripts/adr.mjs new "<decision as a sentence>" --area security [--status Accepted]
node scripts/adr.mjs status 0007 Accepted
node scripts/adr.mjs status 0005 Superseded --by 0026
node scripts/links.mjs check                                             # every relative link in every .md
node scripts/links.mjs move --map moves.json [--write]                   # fix links and code mentions after moving docs
```

`adr.mjs check` fails on: bad file names or titles, an unknown status, missing
sections or dates, a one-sided supersede, a mention of an ADR that doesn't
exist, a cited repository path or file name (e.g. a migration) that no longer
exists, a broken link, or an index row out of step with its file.

## Developing

```sh
claude --plugin-dir plugins/vadr     # try it in a session without installing
npm test                                    # from the repository root
npm run validate
```
