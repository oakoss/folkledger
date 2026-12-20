# Navigation, language and family updates

A relative can follow a citation, return to a dispute and contribute by phone, keyboard or pointer without learning a separate expert interface.
Use the [accepted navigation](../research/0076-release-review.md#4-organize-navigation-around-tasks) and the Bell comparison as the design reference. Prototype behavior does not certify accessibility or security.

Apply the [shared contract](README.md#shared-contract) to each operation.

## S27

**Compare two relatives** · [A27](../adrs/0027-genealogy-ux.md) · Demonstration B

Carry an authorized return location, focused person, visible evidence and unresolved question through tree, list and research views. Show both Alex Bell candidates and the source one action away.

Support keyboard and touch, preserve position, offer neither and leave pending. Provide a list alternative and equivalent evidence on narrow screens. Use neutral descriptions.

- **S27.1** — Start from a direct link, inspect the address, return and leave the comparison unresolved. Repeat from tree and list without losing context.
- **S27.2** — Hide one profile. No placeholder count, branch label, shortcut or focus target may identify it. A pending comparison cannot imply a winner.
- **S27.3** — Reach Home, Tree, Research, Sources and Family by keyboard, screen reader and touch. Keep current tree and workspace visible, with global account, help and activity access. Return from a cited region without losing the draft. Verify WCAG 2.2 AA paths with zoom and RTL content.
- **S27.4** — Customize a TanStack Hotkeys shortcut. With focus in a text field or dialog, require the focused control to handle its own keys. Remount the view and verify one invocation per shortcut, with no duplicate listeners. The old binding must stay inactive.

Related requirements — [S06](genealogy.md#s06), [S44](platform.md#s44).

## S28

**Render the research desk** · [A28](../adrs/0028-design-system.md) · Demonstration B

Use the approved Heritage mark, forest green, custom lettering and simplified favicon with the quiet research desk. Use Oakoss components where ready and the accepted React Aria fallback where needed.

Specify visible focus, readable hierarchy, non-color cues, reduced motion and responsive reflow. Review dark, light, print and shared-screen views with fictional content.

- **S28.1** — Check both cousins and the citation dialog at desktop and mobile widths, zoomed and by keyboard. Confirm focus returns and the multi-page print preserves citations.
- **S28.2** — Use a restricted note and a long translated name. Shared preview and print must omit the note without clipping the name or obscuring controls.
- **S28.3** — Check application and generated Oakoss controls against the [Tabler decision](../adrs/0028-design-system.md#interface-icons). Verify small Tree and Cite controls, localized names, decorative SVGs and RTL navigation. Fail on a second icon family in rendered controls or an unnamed icon button. Keep the action understandable when its decorative icon is hidden.

Related requirements — [S27](experience.md#s27), [S31](experience.md#s31).

## S30

**Start and rediscover a task** · [A30](../adrs/0030-onboarding.md) · Demonstration B

Offer a blank workspace, reviewed import, clearly fictional example and scoped invitation landing. Derive command results from current authority and context. Store dismissible help preferences independently of research.

Show the next action in context and through the command palette. Provide visible alternatives to shortcuts. Optional tips can be skipped and reopened.

- **S30.1** — Find citation review through command search, dismiss help and repeat it unaided from the record. Leave the example without copying it to a real tree.
- **S30.2** — Revoke an invitation after the palette opens. Remove the target, reject cached activation and offer a safe return without revealing the tree.
- **S30.3** — Open the English-first responsive PWA on phone and desktop. Start blank, stage a reviewed import, explore the isolated example and follow an invitation separately. Repeat with tips off. A demo edit must never appear in real research.

Related requirements — [S08](collaboration.md#s08), [S44](platform.md#s44).

## S31

**Read evidence across languages** · [A31](../adrs/0031-multilingual-access.md) · Demonstration B

Keep interface language, region, zone, calendar and measurement preferences separate in the account menu. Preserve original text, direction and date precision. Use Intl for display and IANA zones for civil schedules.

Expose TimeDetails by pointer, keyboard and touch with local, UTC, relative and precise instant values. Never fabricate an instant for a historical date. Keep machine translations reviewable.

- **S31.1** — Switch regional preferences while viewing Spanish evidence, a right-to-left name and a date-only record. Verify reading order, focus and an unchanged original on reload.
- **S31.2** — Exercise a repeated or missing local hour. Require explicit handling without silent rescheduling. A translated label cannot rewrite a source or reveal a private field.

Related requirements — [S04](genealogy.md#s04), [S40](foundation.md#s40).

## S32

**Deliver a permitted update** · [A32](../adrs/0032-family-communications.md) · Demonstration B

Bind an activity to actor, audience, event type, destination and delivery preference. Distinguish security and recovery mail from optional family updates. Reauthorize at dispatch and link opening.

Offer an in-app inbox and permitted history, delivery status and retry. Disable Web Push by default. Use generic device text after opt-in. Review translations of sensitive copy.

- **S32.1** — Change preferences between scheduling and delivery. Honor the new setting and deduplicate the event. Simulate mail failure and preserve the appropriate in-app path.
- **S32.2** — Revoke access before sending a digest. Exclude the event and counts. A stale deep link and a shared lock screen reveal no family context.
- **S32.3** — Draft a translation using only approved templates and fictional examples. Require review before release and fill private variables locally. Without separate permission no family content may be sent for translation.

Related requirements — [S08](collaboration.md#s08), [S13](operations.md#s13).

## S47

**Follow a contribution through correction** · [A47](../adrs/0047-product-experience.md) · Demonstration A, B, C, E

Connect each task to its evidence, review state, audience and next action. Retain the original wording and actual contributor across permitted views. Keep release previews distinct from local saves.

Show outstanding conflicts with links to the exact issue. Recover from interruptions and explain denied actions without dropping permitted work. Provide an accessible path to the source.

- **S47.1** — In A correct the Bell link and preserve the census wording. In B review an annotation. In C revoke during offline edit. In E independently reopen the permitted archive and verify the cited address and disputed parentage remain intact.
- **S47.2** — Remove permission mid-review. Verify the old preview cannot release and the reader still sees independently permitted evidence and unresolved parentage.
- **S47.3** — Enter one household with several recorded roles. Reuse the citation across people. Check each role against the source and confirm no family relationship was inferred from co-residence.

Related requirements — [S27](experience.md#s27), [S26](research.md#s26), [S37](platform.md#s37).
