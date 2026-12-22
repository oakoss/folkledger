# Forms and components

## Choose a control

Start with the existing Oakoss UI control when it fits. Use the approved
React Aria fallback for gaps. Review generated controls as part of the
application, including their labels, icons and server-rendered output.
Use [Tabler](../adrs/0028-design-system.md#interface-icons) throughout.
Hide decorative SVGs from assistive technology and give icon-only
actions localized names. Hide the icon in a test and check the action
still makes sense.

## Place a component

Install Oakoss items with the [web registry aliases](../../apps/web/components.json).
Keep generated components in `src/components/ui`, the icon files in
`src/components`, and registry helpers in `src/hooks` and `src/lib`.
Keep the [MIT notice](../../apps/web/OAKOSS-LICENSE) with the web app.
Build shared Folkledger controls in [components/folkledger](../../apps/web/src/components/folkledger/).
Keep feature-specific views with their module.

On upgrades, compare a clean install with the [consumer check](../design/oakoss-ui.md#tabler-consumer-check).
Review the files before overwriting, remove obsolete helpers after checking
imports and keep only registry files in [the declaration project](../../apps/web/tsconfig.oakoss.json).
Keep global CSS in [src/styles/global.css](../../apps/web/src/styles/global.css).
Include new component locations in its Tailwind source paths.
Check computed styles in the built application as well as isolated controls.

## Space related controls

Use relative spacing so gaps grow with the reader's text size. The pixel
values below assume a 16 px root font.

| Relationship | Default gap | Tailwind |
| --- | --- | --- |
| Icon and label | 8 px (0.5rem) | `gap-2` |
| Related buttons | 12 px (0.75rem) | `gap-3` |
| Actions and status message | 16 px (1rem) | `gap-4` |
| Distinct form sections | 24 px (1.5rem) | `gap-6` |
| Major page sections | 32 px (2rem) | `gap-8` |

Set the gap on the parent layout. Check that the last wrapped button
and its focus ring stay clear of the message with optional content absent
and text enlarged. Size touch targets independently of these gaps.

## Let the researcher know when editing is safe

Keep server rendering enabled. Resolve language, direction, timezone and
initial labels per request. Use typed Paraglide messages for interface
copy and Intl for display. Preserve source wording across locale changes.

Put messages in `apps/web/messages/{locale}/{module}.json`. Match the
top-level key to the filename and nest by workflow, for example
`research.argument.save`. Reserve `common` for text with the same meaning
across modules. Keep full sentences together so translators can reorder inputs.

Expose each message through the module's typed `messages.ts` or
[common adapter](../../apps/web/src/i18n/common.ts). Call the function when
rendering or handling the event. Only adapters access generated message keys.
Validate inputs with ArkType before formatting, as in
[source dates and counts](../../apps/web/src/modules/research/messages.ts).
Register new files in [inlang settings](../../apps/web/project.inlang/settings.json)
and run `pnpm --filter @folkledger/web run messages` before type checking.

| Interaction | Before scripts are ready | After startup |
| --- | --- | --- |
| Immediate native input | Keep the native field usable. | Compare the visible value before hydration, after hydration and at submission. |
| JavaScript-dependent control | Keep fields read-only, dependent actions disabled and the delay explained. | Use `useHydrated()` and verify the current draft before enabling edits. |
| Interrupted correction | Show a safe pending state. | Check account, tree, grant and base revision before restoring eligible text. Never submit on restoration. |

Keep forms, approvals, navigation, search and recovery on the normal
hydration path. For a blocked script or stale page, explain how to
recover without a reload loop. Follow the
[six readiness decisions](../adrs/0043-validation-and-hydration.md#form-readiness).

The fictional [Reed editor](../../apps/web/src/modules/research/components/open-question.tsx)
uses [useOpenQuestion](../../apps/web/src/modules/research/hooks/use-open-question.ts)
to keep an encrypted [tab draft](../../apps/web/src/modules/research/lib/question-draft.ts).
The server releases its key only after a fresh session and write check.
The scope includes the account, selected writable research tree, actor, grant revision and
creation base of zero. Other questions do not change that base. Changing
the server secret or grant can make previous ciphertext inaccessible.
If the same account and actor retain write access, the open editor can
protect visible text under the new grant. Review it before submitting again.
If an editable copy exists and recording its retry ID fails, the editor
holds the request. Discarding a conflicted draft clears the local retry.
Recovery needs the same tab, access and host. It offers no protection
against scripts running in the authorized page. It is not an offline backup.

Before sending, record the operation ID with the exact input. Retry an
uncertain save only on request with that ID. For a correction, use the
actual source revision and repeat the [Reed checks](../specs/reed.md#walkthrough-and-acceptance).

## Validate through the edit lifecycle

1. **Edit.** Keep verbatim input in the draft. Associate instructions and
   errors with their fields. The timing of format announcements during
   partial input is open. Compare the experience while typing and on
   leaving the field before proposing a requirement.
2. **Submit.** Validate the [operation contract](arktype.md) on the server
   even when the browser accepted it. Announce pending state and prevent
   a second submission of the same intent.
3. **Resolve.** Distinguish an invalid field from stale evidence. For a
   field error, preserve the draft and focus the error or its summary.
   For a stale scan, offer a fresh comparison before another approval.
4. **Confirm.** Announce what actually changed. A saved proposal still
   needs review. If the response is lost, reconcile before offering retry.

Exercise these states with keyboard and screen reader. Verify labels,
error associations, focus order and status announcements without color.

## Submit and recover

Translate field issues using application-owned message keys. Move focus
to actionable feedback. Keep permitted input after validation fails.
Read the operation outcome even on HTTP 200. After offline submission,
the operation queue owns retries. Treat further typing as a new revision.
Distinguish a local draft, a pending change and a confirmed save.

## Review the Bell comparison

Show both cousins with neutral labels and the census one action away.
Offer neither and leave the issue pending. Open the citation by keyboard,
inspect the address, close it and verify focus returns. Repeat at phone
width, with zoom, long names, RTL content, reduced motion and high
contrast. Check the list alternative and the printed citation.

Use [S27](../specs/experience.md#s27), [S28](../specs/experience.md#s28)
and the [component checks](../design/oakoss-ui.md#implementation-checks).
Record which devices and assistive technologies were actually exercised.
