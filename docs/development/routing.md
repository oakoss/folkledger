# Routing and navigation

## Choose the route owner

Use one TanStack Start application under `apps/web`. The shared root
must be safe for a signed-out visitor. The pathless groups below follow
[A39](../adrs/0039-developer-workflow.md#decision).

| Area | Responsibility | Review check |
| --- | --- | --- |
| Shared root | Common document and public-safe context | Inspect initial HTML, metadata and serialized data without a session. |
| `_public` | Landing page and public navigation | Give `/` one owner. Hovering a link must not fetch private evidence. |
| `_auth` | Sign-in and recovery | Resume only a validated internal destination and check access again. |
| `_app` | Signed-in home at `/dashboard` and the research workspace | Direct links, refreshes and history navigation enforce current authority. |
| API routes | Separate transport handlers | Invoke the same authorized operations as web server functions. |

For a new page, start with the smallest route module that coordinates
validated parameters, loading, rendering and recovery. Put reusable
research behavior in the feature. Keep route generation owned by web.

## Organize a route

Keep each layout inside its directory. Pathless groups add no URL segment.

- `_public/route.tsx` renders the public outlet. `_public/index.tsx` owns
  `/` and stays independent of session checks.
- `_auth/sign-in.tsx` owns `/sign-in`. Add `_auth/route.tsx` when guest
  pages share a layout or guard.
- `_app/route.tsx` checks the session in `beforeLoad` and supplies permitted
  trees to its children through route context. Carry a validated dashboard
  tree and question pair or `returnTo=bell` with an optional validated tree ID through
  sign-in. Discard incomplete dashboard pairs. Never forward a raw URL.
- `_app/bell.tsx` owns `/bell`. Its same-origin read checks the separate
  comparison grant after hydration. A bare link only resolves when the
  installation has one comparison. Keep profile selection, notes and reasons
  out of the URL.
- `_app/dashboard.tsx` owns `/dashboard` and validates its own search state.
  The keyed question view reads evidence after hydration through the
  authorized server function and cancels on unmount. Every server operation
  checks access independently of the layout.

- Keep leaf pages flat until they need nested routes. Keep
  reusable components and service logic in the owning feature.
- Return only what the page needs. A change to a display-only choice
  should not trigger a new evidence query. A tree or access change must
  invalidate results even when the visible search parameters match.
- Keep a recoverable loader error near the affected page. Offer retry
  for temporary failures, fresh review for stale data and a safe return
  destination for unavailable records. The outer boundary must handle
  unexpected errors without exposing server messages or private titles.

## Follow a private link

1. Parse route references and validate search input with ArkType. Keep
   these portable. A valid reference can still point to another tree.
2. Use the route guard to direct a signed-out visitor to sign-in. Withhold
   private titles, snippets and counts while access is unknown.
3. In the loader, ask the server for the authorized view. Check current
   account, grant, tree and resource in the server operation. Apply that
   scope to nested records and file references before serialization.
4. Render the permitted revision and available actions. Distinguish an
   empty collection from a temporary failure. Where discovery is denied,
   avoid disclosing whether a record exists.
5. When the tree changes, invalidate the old view and discard late results.
   Recheck access before restoring focus, draft text or a citation dialog.

## Decide what survives navigation

| Value | Owner | Example |
| --- | --- | --- |
| Applied, shareable filter or page | Typed router search state | Return to a list in the same sort order. |
| Sensitive search terms | Authorized workspace | Resume a name search without putting names in browser history. |
| Open menu or comparison selection | Component or scoped XState Store | Clear selection on a tree change. |
| Unsubmitted reading | Editor and scoped draft store | Recover only after checking authority and revision. |
| Committed reading | Server | Re-fetch the permitted revision after a stale confirmation. |

Register the router type. Derive loader dependencies from validated
values that affect the result. Avoid mirroring an applied filter in a
second store. Recover harmless display parameters individually. Reject
invalid bulk criteria so a malformed selection cannot become “all”.
See [A44](../adrs/0044-state-management.md#router-and-workspace-refinements).

## Test the return trip

Open the Reed page while signed out. Sign in, follow a citation and return
with the draft and keyboard focus intact. Delay a second request, switch
trees, resolve the old response and use Back. Check visible text, counts,
focus targets and cached data for the original private marker.
Repeat with revoked access under [S44](../specs/platform.md#s44).
