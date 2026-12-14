# Product standards

What {{PROJECT}} is for, the words we use, and how a feature goes from an idea
to something people use.

<!--
TAILOR sections 1-3 from the code and the team: what this repository owns
versus other services, its principles, and its vocabulary (UI word, meaning,
name in code). Delete this comment and the markers when done.
-->

## 1. What {{PROJECT}} owns

<!-- TAILOR: a two-column table, "{{PROJECT}} owns" / "Others own". Name the shared
services (identity, billing, notifications) that this repository relies on
rather than owns. -->

| {{PROJECT}} owns | Others own |
|---|---|
| | |

## 2. Principles

<!-- TAILOR: four to six principles that decide arguments, each one line plus why. -->

## 3. Vocabulary

Use these words in the UI and in documents. Code identifiers may differ.

| Say | Meaning | In code |
|---|---|---|
| | | |

Running example: <!-- TAILOR: one organisation, its places, customers and
people, used in every spec so readers can follow without the code. -->

## 4. From idea to built

```
 Idea ─► PRD ─► RFC (if the design isn't obvious) ─► ADRs ─► build ─► current spec
        plans/   plans/                              adr/              specs/current/
```

| Step | Document | Template | Done when |
|---|---|---|---|
| Need | PRD in `specs/plans/<area>/prd-<feature>.md` | [templates/PRD.md](../templates/PRD.md) | The owner agrees the stories and scope |
| Design | RFC in `specs/plans/<area>/rfc-<topic>.md` | [templates/RFC.md](../templates/RFC.md) | Reviewers accept; open questions answered |
| Decisions | ADRs in `adr/` | [templates/ADR.md](../templates/ADR.md) | Each lasting choice is Accepted |
| Work | Items in [specs/plans/roadmap.md](../specs/plans/roadmap.md) and the task sheet | — | Tasks have IDs |
| Built | `specs/current/<area>/` updated; PRD and RFC deleted | — | The definition of done below holds |

Small changes skip steps: a field on an existing screen needs a task and a spec
update, not a PRD.

## 5. Definition of done (feature)

- [ ] Every user story's acceptance criteria pass, including the refusals.
- [ ] Every repository involved is released, in the right order.
- [ ] `specs/current/` describes it; the PRD and RFC are removed; the roadmap is updated.
- [ ] Error codes have user-facing messages.
- [ ] Changes it makes are audited.
- [ ] Support (staff) can see and help with it where relevant.

## 6. Writing for users

- Plain words, short sentences, the vocabulary above.
- Say what happened and what to do next, never "constraint violation".
- Never blame the user; never show codes or ids in messages.
- Dates and times in the organisation's time zone (default `Asia/Kolkata`).
