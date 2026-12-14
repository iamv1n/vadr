---
description: Check the current changes against the accepted ADRs
argument-hint: [base branch or commit, default main]
---

Use the `adr` skill, §4 "Check a change against the ADRs", on the changes in
this branch against the base given here, or `main` if none: $ARGUMENTS
(`git diff <base>...HEAD` plus any uncommitted changes).

For each accepted ADR in the areas the change touches, say whether the change
follows it, breaks it (quote the rule), or closes one of its Known gaps. Also
check the security standard's review checklist if the change adds or alters a
route, a table or an authentication path. End with what must change before
merging, and any ADR to propose or update. Don't edit files unless I ask.
