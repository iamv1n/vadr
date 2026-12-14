---
name: setup
description: Set up the vadr documentation structure in a new or nearly empty repository - standards (engineering, security, product, organization), ADRs with their index and lifecycle, specs split into current and plans with a roadmap, PRD/RFC/ADR templates, and a CLAUDE.md section - then tailor the standards to the repository's real tooling. Use when the user starts a repository or asks to "set up ADRs", "add the docs structure", "create the documentation setup". For a repository that already has documents to sort out, use vadr:adopt instead.
---

# Set up documentation in a new repository

The structure, and what each part is for:

```
documentation/
  README.md            the map
  standards/           how we work: engineering (coding conventions), security, product, organization
  adr/                 why: README (index, lifecycle, open questions) + 0001
  specs/current/       what the code does today, per area
  specs/plans/         what is designed and not built; roadmap.md
  templates/           PRD.md, RFC.md, ADR.md
CLAUDE.md              gains a "Documentation" section
```

The scripts ship with this plugin, two levels above this skill's base directory
(shown when the skill loads): `<skill base>/../../scripts/`.

## 1. Check first

- Run `git status` and `git reflog -5 --date=iso` in the repository. If someone
  else has fresh uncommitted work, ask before changing anything.
- Look for existing documentation: `README.md` beyond a stub, `docs/`,
  `documentation/`, `*.md` in the root, `.github/*instructions*`, an existing
  `CLAUDE.md`. If there is more than a stub, **stop and use `vadr:adopt`**: it
  sorts existing documents before scaffolding.
- Ask the user for anything you can't find: the project's display name, and
  whether the folder should be `documentation/` (the default) or `docs/`.

## 2. Lay the structure

```sh
node <skill base>/../../scripts/scaffold.mjs --project "<Name>" --dry-run   # show what it would create
node <skill base>/../../scripts/scaffold.mjs --project "<Name>" [--docs docs]
```

It never overwrites a file and adds the CLAUDE.md section once, so it is safe
to re-run.

## 3. Tailor the standards

Every section marked `TAILOR` in `documentation/standards/` must be filled from
the repository, not from habit:

| File | Fill from |
|---|---|
| `engineering.md` | Config files (`tsconfig*.json`, eslint, prettier, `package.json` scripts, `go.mod`, `Cargo.toml`, `pyproject.toml`, Dockerfile), the folder layout, and two or three real modules sampled for naming, layering, errors, logging and tests. The exact typecheck, lint and test commands, each one run once to confirm it works. |
| `security.md` §2 | How this repository authenticates callers (which tokens? which guard or middleware?), declares permissions, and scopes data to its owner. |
| `product.md` §1–3 | What this repository owns versus shared services; its vocabulary; a running example. Ask the user where the code can't tell you. |
| `organization.md` §1, §7 | Neighbouring repositories and ports, release order, where it deploys. |

Delete each `TAILOR` comment once its section is filled. Leave a section short
rather than invent rules the code doesn't follow.

## 4. Record the first real decisions

A new repository already has decisions: framework, database, how it
authenticates, how it talks to other services, its error format. Record
the ones a newcomer would ask about, each with `adr.mjs new "<title>" --area <area> --status Accepted`
(skill `adr` for the content). Usually three to eight. Ask the user to confirm
any you are unsure were deliberate; record those as Proposed.

## 5. Finish

```sh
node <skill base>/../../scripts/adr.mjs check
node <skill base>/../../scripts/links.mjs check
```

Both must pass. Commit only the paths you created, with explicit `git add --`
paths (never `-A`), on a branch like `docs/setup`, as `docs: documentation
structure, standards and first ADRs`, if the user wants commits. Report what was
created, what you tailored, the ADRs recorded, and anything left for the user to
decide.
