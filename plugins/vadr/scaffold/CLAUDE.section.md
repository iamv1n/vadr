<!-- vadr: documentation section. Keep this marker; the scaffold uses it to avoid adding the section twice. -->
## Documentation

`documentation/` holds four kinds of document:

| Folder | Holds | Rule |
|---|---|---|
| `standards/` | How we work: engineering (coding conventions), security (checklist §8), product (vocabulary, idea to built), organization (git, releases) | Read engineering and security before writing code |
| `adr/` | Why: one decision per file, with known gaps | An accepted ADR wins over everything else |
| `specs/current/` | What the code does today, per area | Update in the same commit as the code |
| `specs/plans/` | What is designed and not built: PRDs, RFCs, `roadmap.md` | A plan says what is built and what is left |

Before changing authentication, access, a contract others rely on, or the
schema, read the accepted ADRs in that area (`documentation/adr/README.md`).
Outdated documents are deleted, not archived.

Skills from the `vadr` plugin:

| Skill | Use it to |
|---|---|
| `vadr:adr` | Propose, accept, supersede or check decisions; check a change against them |
| `vadr:spec` | Write or update a current spec or a plan |
| `vadr:adopt` | Bring old documents into this structure |
| `/vadr:review` | Check a branch against the accepted ADRs before merging |
