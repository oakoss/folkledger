# Security and authorization

## Know the exposure boundary

GEN-6 is a fictional development exercise. Apply secure defaults and the
applicable ASVS Level 1 checks. Before protected personal use, verify
the additional controls in [A11](../adrs/0011-phased-security.md#decision),
including verified passkeys, MFA, independent recovery and encrypted
restore. Repeat the family isolation checks before invitations.

## Review a private operation

1. Resolve the authenticated account and any delegated actor on the server.
   Keep session cookie caching disabled per [S34.1](../specs/platform.md#s34).
   Check current tree access independently of session validity.
2. Validate the requested action, resource, version and destination.
   A grant to inspect a page cannot authorize sharing it with an AI service.
3. Apply permission filters before ranking, pagination, counts and nested
   selection. Protect bytes, thumbnails, titles and snippets as well as rows.
4. Recheck authority before commit, dispatch, replay or release. Withhold
   discovery where required. Remove stale client state on scope changes.

## Prove denial without hiding everything

Use two fictional trees with the same local record number. Load the
permitted record, revoke its grant while the session remains valid and
repeat the read and write. Check the stored revision and every rendered
surface. Independently permitted material must remain usable.

Repeat after revoking a session on another instance. Run without Redis.
Better Auth joins passed the [local host checks](performance.md#optimized-application-reads)
with cookie caching off. Repeat on each deployment target before relying
on joined reads. See [S34](../specs/platform.md#s34) and
[S08](../specs/collaboration.md#s08).

For disclosure failures, inspect [diagnostic output](logging.md) alongside
the response, browser caches and printable view. Record the failure using
the synthetic fixture and a safe reproduction.
