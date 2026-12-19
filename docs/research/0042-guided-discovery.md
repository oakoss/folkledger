# Find an action, learn it and repeat it independently

- Outcome: [Refinements and clarifications accepted](../adrs/0030-onboarding.md)
- Reviewed: 2026-12-18
- Related: [15 onboarding principles](0041-onboarding.md#fifteen-accepted-principles), [commands and shortcuts](0035-ux-discoverability.md#4-commands-and-efficient-repeat-work), [AI assistance](../adrs/0029-ai-interaction.md)

## 1. Walkthroughs and libraries

Try one “Show me” step beside an actual control. Reveal its normal
location, explain the next choice and let the person do it. Keep the
draft intact. Advance only when the application confirms the intended
outcome. Opening a dialog does not mean a citation was saved.

| Option | Best use to evaluate | Concern |
| --- | --- | --- |
| Existing UI components and inline instructions | One action, a short example or recovery advice | The application must manage focus and target changes. |
| [Driver.js](https://driverjs.com/docs/basic-usage) | Single highlights, hints and sequenced tours | Verify that the highlight allows the intended interaction on touch and with a keyboard. |
| [React Joyride](https://react-joyride.com/docs/hook) | React tours with controlled or internal step state | Test its [focus handling](https://react-joyride.com/docs/accessibility) alongside application dialogs and an interrupted workflow. |

The inspected [Driver.js license](https://github.com/nilbuild/driver.js/blob/master/license)
and [React Joyride license](https://github.com/gilbarbara/react-joyride/blob/main/LICENSE)
are MIT. Verify the selected release before adoption. Start without a
tour dependency. Revisit if multiple workflows need coordinated overlays.

Resolve steps by action and current view. When the phone layout moves
Cite into a menu, reveal that path. If the target disappears, give
permitted text directions or exit safely. Never simulate clicks through
an approval. Keep a readable alternative to every visual highlight.

## 2. Command palette and natural language

A visible **Find an action** button opens the same palette as a
configurable shortcut. Give it a labeled, full-width search surface on
phones. Keep ordinary menus available. Use an action filter within the
existing search design so family records do not crowd out instructions.

The sibling oakoss/ui source at ea7e3b50 in
`packages/ui/src/components/ui/overlays/command.tsx` defines a command
dialog, React Aria autocomplete, item keywords and a default contains
filter with base sensitivity. This is a candidate for the UI. Full
sentence matching, access filtering and ranking need application logic.
No component was run or installed.

[VS Code commands](https://code.visualstudio.com/api/extension-guides/command)
distinguish visibility from enablement. For each action, resolve the
localized label, aliases, allowed context, visible route, current shortcut
and help reference from the same definition used by menus. Explain a
safe unmet prerequisite such as “Select two records”. Omit protected
possibilities entirely, including from hints, pins and result counts.
Recheck authority and target revision when opening or executing.

| Typed request | Suggested result | Boundary |
| --- | --- | --- |
| “Where did I find this?” | Cite this entry · Record → Sources | Show the path or open a draft. Never invent a locator. |
| “Are these the same person?” | Compare people | Require two permitted selections. Leave identity undecided. |
| “Add dad” | Add a parent | Show whose parent and let the user choose the relationship. |
| “Share” | Review sharing options | Show the target, audience and effect before any disclosure. |

Start with local, translated phrases, synonyms and token matching.
Rank exact labels and curated phrases ahead of weaker matches. For
ambiguous requests show alternatives. Keep focus on the chosen item
while results update. Never send typed text to AI, provider search or
analytics automatically. Offer explicit record search or help when
there is no match. Clear transient results when access or context changes.

[Chrome shortcuts](https://support.google.com/chrome/answer/157179?hl=en)
include Ctrl+K for search. Treat the earlier shortcut example as
provisional. Check [TanStack Hotkeys input handling](https://tanstack.com/hotkeys/latest/docs/guides/inputs-and-browser-defaults)
with editors, composition, dictation and nested dialogs. Test remapping
and browser conflicts before selecting platform defaults.

## 3. Embedded genealogy education

The [UK National Archives E 179 glossary](https://www.nationalarchives.gov.uk/help/e179/glossary.htm)
explains terms in a particular collection. The [US National Archives census guide](https://www.archives.gov/research/census/1850-1950)
shows how record details can suggest further searches. Use both patterns.

Offer a short original definition, applicable place, period, language
and record type, an example, a limitation and an inspectable reference.
Keep historical wording alongside a modern explanation. Review rights,
attribution and revision before distributing material offline. Identify
uncertain meanings and offer competing readings where appropriate.

In the fictional Nashville directory, “clerk” describes a listed occupation.
It cannot resolve store ownership. “What could I check next?” can suggest
looking for business records. Starting that search is a separate choice.
Keep the definition, research advice and evidence about M. Reed distinct.

## 4. Adaptation and workspace presets

Follow [W3C guidance on familiar interfaces](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o8p04-interface/).
Try optional layouts such as “Read a record”, “Compare evidence” and
“Collect memories”. Preview the panel changes, undo them in one step
and preserve the active draft. Keep navigation and review controls stable.
A layout changes presentation only. It cannot change privacy, grant
editing rights, enable AI or silently broaden a search.

Start with explicit pins and layout choices. A local dismissed-tip ID
can suppress repetition without storing a query or a relative's identity.
Keep this state separate by signed-in profile. Avoid behavioral profiles,
inferred expertise, automatic reordering and cross-device tracking.

## 5. Cognitive load and intergenerational use

[W3C guidance for older users](https://www.w3.org/WAI/older-users/)
connects usability needs to accessibility standards. Recruit by varied
experience with devices and genealogy across generations. Ask participants
what assistance they prefer. Avoid treating age as a proxy for either skill.

Test the same task with touch, keyboard, screen reader, magnification
and a narrow viewport. Use labeled controls, one instruction at a time,
repeatable examples and no timed dismissal. Allow a family helper to
point someone to an instruction without gaining record access. A link to
help should contain no family details or authority to perform an action.

## Eight accepted refinements

1. Include a visible, keyboard-accessible command palette with touch support and ordinary menu equivalents.
2. Match everyday phrases locally. Show alternatives, the normal menu path and the current shortcut.
3. Reuse action definitions across guides and commands. Recheck targets and permissions before effects.
4. Start guidance inline. Resume from confirmed work and recover when a control moves or disappears.
5. Tie glossary entries to historical context, provenance and limits. Separate instruction from evidence.
6. Offer reversible task layouts with stable navigation and unchanged permissions.
7. Keep tip state minimal and private. Let people share instructions independently of family data.
8. Test independent reuse across input methods, experience levels and generations.

## First evaluation

Give one group a fictional directory entry with ordinary menus and help.
Give another the same options plus the palette and “Show me”. Ask both
to record where they found the entry without identifying M. Reed as Mary.
On a later visit use a different entry, without prompting either group.
Record first choice, successful citation, mistaken attachment, need for
help and time to find the action again. Ask participants to explain what
was saved and who can see it.

Check separately that a revoked selection cannot appear in suggestions,
an interrupted guide cannot save twice, a shared instruction reveals no
record, and typing cannot initiate an external call. These are proposed
trials. No usability or runtime results are claimed.

## Six accepted clarifications

Apply the existing [search](../adrs/0014-search-and-retrieval.md),
[extension](../adrs/0018-community-extensions.md) and
[presentation privacy](../adrs/0028-design-system.md) decisions to the
following situations. Use them as acceptance checks for the palette.

| Situation | Expected behavior |
| --- | --- |
| Someone opens the palette while showing family photos | With an empty query, offer safe actions and help. In presentation mode, suppress sensitive recent items, pins and accessible labels. Clear prior results when switching profiles or trees. |
| A person types a relative’s name into Find an action | Offer “Search this tree” explicitly. Do not widen the search, start an AI conversation or add keystrokes to research history. Record permitted search details only after the user submits a research query. |
| A delayed result arrives just as someone presses Enter | Keep the selected action and its target stable by ID. If either becomes invalid, ask for a fresh selection. Never activate the row that moved into the same position. |
| Someone opens help halfway through transcribing a name | On dismissal restore the permitted draft, selection, focus and scroll position. If the original control disappeared, return to a safe location and explain the interruption without disclosing restricted details. |
| An extension offers an action with the same name as a built-in command | Identify the provider. Keep distinct IDs and prevent replacement of built-in commands or shortcuts. A palette entry grants no agent access. Remove stale entries when the extension is disabled. |
| A relative follows an instruction written for a different language, device or release | Resolve a stable help topic to the current localized control. When unavailable, offer a readable explanation or route back to Help. Never substitute a different action or execute one from the link. |
