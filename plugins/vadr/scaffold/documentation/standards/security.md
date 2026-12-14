# Security standards

The bar every change to {{PROJECT}} meets. The reasoning is in the ADRs linked
from each section; §8 is the checklist for a review.

<!--
TAILOR the sections marked TAILOR to this repository: its realms or user types,
its guards or middleware, how data is scoped to its owner, its secrets.
Keep the principles. Delete this comment and the markers when done.
-->

## 1. Principles

1. **Deny by default.** Every route or action requires sign-in unless marked
   public on purpose, and declares what permission it needs.
2. **Fail closed.** A check that can't be completed refuses.
3. **Least privilege.** People and services get what their role needs, no more.
4. **Defence in depth.** The guard checks the permission; the query scopes the
   data to its owner; the database refuses what must never happen.
5. **Nothing secret is stored or logged in a usable form.**
6. **The server decides.** Screens hide what a user can't do for comfort only.

## 2. Authentication and authorisation

<!-- TAILOR: the guards and decorators to use, where identity comes from
(tokens and how they are verified), how permissions are declared (typed keys
from one module, never strings), how data is scoped (organisation from the
verified context, never the body; another owner's record is a 404). -->

## 3. Input

- Validate every body, query and parameter; reject unknown fields. IDs are UUIDs.
- Queries are parameterised. No string-built SQL, including `ORDER BY`: map sort
  fields through an allow-list.
- Bound list sizes and array inputs.
- Files go through presigned uploads with type and size limits.

## 4. Secrets and cryptography

| Need | Use |
|---|---|
| Password | argon2id |
| Token that grants something (invite, refresh, link) | 32 random bytes from a CSPRNG; store a SHA-256 hash; show once |
| Compare secrets | constant-time comparison, lengths checked first |
| Value that must be read back | AES-256-GCM, key from configuration |
| Signed tokens others verify | Ed25519 (EdDSA) with a `kid`, public keys in a JWKS |

- No `Math.random()` for security, no MD5 or SHA-1, no home-made crypto.
- Secrets come from the environment; never commit `.env` files or keys.
  Staging and production never share keys, databases or cookie domains.

## 5. Logging, audit and personal data

- Never log passwords, tokens, codes, secrets, cookies, `Authorization` headers
  or full bodies of sensitive requests. Avoid emails and phone numbers; log ids.
- Changes to who can do what, and to people's data, write an audit record in the
  same transaction as the change.
- Error responses carry no stack traces or SQL outside development.

## 6. Environments

- Development shortcuts never reach a deployed environment: the app refuses to
  start with one set in staging or production.

## 7. Dependencies and supply chain

- Run an audit (`npm audit --omit=dev` or the language's equivalent) before a
  release; fix or record high and critical findings.
- Map only your own scope (e.g. `@yourorg`) to a private registry, so a public
  package with the same name can never replace an internal one.
- Build secrets go in as BuildKit secrets, never build arguments or files left in an image.

## 8. Review checklist

- [ ] Every new route or action requires sign-in, or is public on purpose with a reason in a comment.
- [ ] It declares its permission; data is scoped to its owner; another owner's record is a 404.
- [ ] Input validated; no string-built queries; list sizes bounded.
- [ ] Secrets hashed or encrypted, shown once, compared in constant time.
- [ ] No secrets or personal data in logs, errors or audit diffs.
- [ ] Changes are audited in the same transaction.
- [ ] Tests include the refusals: no permission, another owner, bad input.
- [ ] No development shortcut that could reach staging or production.

## 9. Known open issues

Tracked in ADRs ("Known gaps" and Proposed ADRs), so they aren't forgotten or re-reported.

| Issue | Where |
|---|---|
| | |

To report a vulnerability, tell the repository owner directly, not in a public channel or ticket.
