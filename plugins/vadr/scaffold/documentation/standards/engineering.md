# Engineering standards

How code is written in {{PROJECT}}. Where the code base is inconsistent, these
are the rules for **new** code; don't rewrite old code just to match unless you
are already changing it. The decisions behind the rules are ADRs, linked where
they apply.

<!--
TAILOR every section marked TAILOR from the repository itself: its config files
(tsconfig, eslint, prettier, go.mod, Cargo.toml, package.json scripts), and the
patterns the code actually follows (sample several modules). State facts, not
wishes. Delete this comment and the TAILOR markers when done.
-->

## 1. Tooling

<!-- TAILOR: language and version, formatter and its settings, linter, test
runner, type checker; the exact command for each. -->

| Tool | Setting | Run |
|---|---|---|
| | | |

## 2. Files and folders

<!-- TAILOR: the module layout with one real example tree, file naming
(kebab-case and role suffixes, or the language's convention), where shared
code and tests live. -->

## 3. Names

<!-- TAILOR: a table of what is named how, with a real example each: types,
functions, constants, files, database tables and columns, API fields and
routes, error codes, events, migrations. -->

| Thing | Style | Example |
|---|---|---|
| | | |

Names say what a thing is. Avoid `data`, `info`, `helper`, `manager2`.

## 4. Imports and dependencies between modules

<!-- TAILOR: relative vs absolute imports; what one module may import from another. -->

## 5. Layers

<!-- TAILOR: what each layer may do (e.g. controller / service / repository /
entity / DTO, or route / loader / component / hook). Where business logic lives. -->

## 6. Data access

<!-- TAILOR: transactions, locking, scoping data to its owner, pagination,
raw queries (always parameterised), migrations (link the ADR). -->

## 7. Errors

<!-- TAILOR: the error type to throw or return, where error codes are defined,
how they reach clients (link the ADR). Catch only to translate or add context;
never swallow. -->

## 8. Logging

- Structured logs through the project's logger, never `console.log` outside CLIs.
- Never log passwords, tokens, codes, secrets, cookies or personal data; log ids.
- Levels: `error` needs attention, `warn` refused or degraded, `info` state
  changes worth seeing, `debug` development only.

<!-- TAILOR: the logger to use and its call shape, event naming. -->

## 9. Configuration

- Settings come from the environment through one config module, not scattered
  `process.env` reads.
- A new variable goes into the example env file with a comment, and into the
  environments spec.
- A setting that weakens security works only outside deployed environments, and
  the app refuses to start with it in staging or production.

## 10. Comments

- Explain **why**, not what.
- Header comments on migrations, on modules with non-obvious rules, and on
  anything a reader would otherwise "fix" wrongly.
- No commented-out code; no `TODO` without a task ID (`TODO(ABC-12): …`).
- Cite docs by repository path; update it if the doc moves.

## 11. Tests

- Every change ships with tests that fail without it. A bug fix starts with a
  test that reproduces the bug.
- Cover the refusals: missing permission, another owner's data, invalid input.

<!-- TAILOR: where tests live, unit vs integration, how they get a database or
mocks, the commands, one good example of each to copy. -->

## 12. Dependencies

- Add a package only when it removes real work; say why in the commit.
- Commit the lock file. Internal packages come from a private registry;
  map only their scope in `.npmrc`.

## 13. Done means

- [ ] Typecheck, lint and tests pass. <!-- TAILOR: the exact commands -->
- [ ] The current spec matches the change.
- [ ] Any decision changed is an ADR; the ADR check passes.
- [ ] No secrets, `.env` files or debug output committed.
- [ ] The security checklist ([security.md](security.md) §8) holds.
