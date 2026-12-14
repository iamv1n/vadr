# How we work

The repositories, who decides what, and the path a change takes from a task to
production.

<!--
TAILOR sections 1 and 7 to this repository (its neighbours, ports, deploy
target). The rest is a sensible default; change it if this team works differently.
Delete this comment and the markers when done.
-->

## 1. Repositories

<!-- TAILOR: this repository and the ones it talks to, what each is, local
port; and the release order when a change spans them. -->

| Repository | What | Local port |
|---|---|---|
| | | |

## 2. Documents and who decides

| Document | Lives in | Who writes | Who decides |
|---|---|---|---|
| PRD (need, stories) | `documentation/specs/plans/<area>/` | Product or engineer | Product owner |
| RFC (design) | `documentation/specs/plans/<area>/` | Engineer | Reviewers named in it; the repository owner breaks ties |
| ADR (decision) | `documentation/adr/` | Whoever proposes | The owner of the area; only they mark it Accepted |
| Current spec | `documentation/specs/current/<area>/` | Whoever changes the code | Kept true by review |
| Standards | `documentation/standards/` | Anyone, by review | The repository owner |

Documents change in the same commit as the code they describe. Outdated
documents are deleted, not archived; git keeps history.

## 3. Tasks

- Work is tracked in the team's task sheet with IDs like `API-19`. Read the
  task's description, not just its title, before starting.
- Branch: `<task-id-lowercase>-<short-slug>`, e.g. `api-19-member-supervisor`.
  Work without a task: `feat/<slug>`, `fix/<slug>`, `docs/<slug>`.

## 4. Commits

- Small, working steps. Each commit builds and passes its tests.
- Subject in the imperative, describing the effect:
  - with a task: `API-19: members report to exactly one supervisor`
  - otherwise: `feat(scope): …`, `fix(scope): …`, `test(scope): …`, `docs: …`,
    `chore: …`, `refactor(scope): …`
- Body: why, and anything a reviewer can't see in the diff.
- Stage explicit paths. People and Claude sessions share checkouts; `git add -A`
  sweeps in their work.
- Never commit `.env` files, keys, dumps with real data or build output.

## 5. Branches, review and merge

- `main` is the mainline.
- Before merging: typecheck, lint and tests green. Fix failing tests first, even
  ones that were failing before, as separate commits.
- Review against: the ADRs it touches, the security checklist
  ([security.md](security.md) §8), the engineering "done" list
  ([engineering.md](engineering.md) §13), and that the current spec matches.
- Merge finished branches into `main`, fast-forward where possible. Push only
  when the owner says so.

## 6. Releases

1. Everything green on the branch to release; merge into `main`.
2. Commit `chore: release X.Y.Z` bumping the version (and the lock file's root
   entries). Minor for features and additive changes, patch for fixes, major
   for a breaking change to a contract others rely on.
3. Annotated tag `vX.Y.Z` with a short changelog: features, fixes, migrations
   to run, contract changes.
4. Push `main` and the tag when the owner approves.

## 7. Deploying

<!-- TAILOR: where it runs, how it is built and deployed, backups, migrations,
the order relative to other services. -->

## 8. Working with Claude Code

- `CLAUDE.md` at the repository root is the entry point. The `vadr`
  plugin provides `vadr:adr`, `vadr:spec`, `vadr:setup`, `vadr:adopt`
  and the commands `/vadr:new`, `/vadr:check`, `/vadr:review`.
- Claude commits locally at working steps; it pushes, tags or opens pull
  requests only when asked, and checks `git reflog` and `git status` before
  switching branches in a shared checkout.
- Claude proposes ADRs; people accept them.
