# vadr

**Architecture Decision Records that stay honest, for Claude Code.**

vadr is a Claude Code plugin that gives every repository the same documentation
structure, keeps ADRs consistent with a checker, and lets Claude set the whole
thing up in a new repository or adopt it in one that already has documents.

```
documentation/
  standards/       how we work: engineering, security, product, organization
  adr/             why: one decision per file, an index, a lifecycle, open questions
  specs/current/   what the code does today, checked against the code
  specs/plans/     what is designed and not built: PRDs, RFCs, roadmap.md
  templates/       PRD.md, RFC.md, ADR.md
```

A feature moves **PRD → RFC → ADRs → build → current spec**. An accepted ADR
wins over a spec; a current spec wins over a plan. Outdated documents are
deleted, not archived: git keeps history.

## Install

```sh
claude plugin marketplace add iamv1n/vadr
claude plugin install vadr@iamv1n
```

Or inside a session:

```
/plugin marketplace add iamv1n/vadr
/plugin install vadr@iamv1n
```

Update with `claude plugin update vadr`, then `/reload-plugins` in an open session.

## Using it

In a repository, ask Claude:

| You say | What runs |
|---|---|
| "Set up the docs structure here" | `vadr:setup` (new repository) |
| "Clean up the docs and set up ADRs for this repo" | `vadr:adopt` (existing documents) |
| "Write an ADR: we sign tokens with Ed25519" | `vadr:adr` |
| "Document the billing API" / "Plan the export feature" | `vadr:spec` |
| "Does this branch break any of our decisions?" | `/vadr:review` |

Commands: `/vadr:new <decision>` proposes an ADR, `/vadr:check` validates the ADR
folder and every documentation link, `/vadr:review [base]` checks a branch
against the accepted ADRs and the security checklist.

Details: [plugins/vadr/README.md](plugins/vadr/README.md).

## Layout

```
.claude-plugin/marketplace.json      the marketplace (iamv1n): lists each plugin
plugins/vadr/
  .claude-plugin/plugin.json         the plugin manifest
  skills/<skill>/SKILL.md            skills: setup, adopt, adr, spec
  commands/*.md                      slash commands: new, check, review
  scripts/                           zero-dependency Node scripts the skills run
  scaffold/                          files laid into a repository
  tests/                             node --test
```

## Developing

```sh
npm test                            # node --test, no dependencies
npm run validate                    # claude plugin validate, plugin and marketplace
claude --plugin-dir plugins/vadr    # try changes in a session without installing
```

Bump `version` in `plugins/vadr/.claude-plugin/plugin.json` for every change;
`claude plugin update` compares versions.

## License

MIT
