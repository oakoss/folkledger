# Design, UI and UX skill screening

Open recommendations for the [Bell prototype](../research/0083-doop-trial.md#applying-both-reviews).
At the time of this screen the owner chose to keep the five existing project skills. Neither
candidate was added. The [paired trial](#paired-trial) informed the
[hosted layout checks](../research/0083-doop-trial.md#hosted-layout-checks).
The later [Logo Design Lite installation](../research/0084-name-screen.md#logo-design)
was a separate decision.

## Where another skill could help

1. **Break UI** (MIT). Impeccable already asks about long text, translation
   and zoom. The extra value is a switch between ordinary and difficult
   data using the same component. Try this in an isolated Storybook story
   with two identical names, a long parent label in another script, a
   missing date and a long unbroken archive identifier. At phone width
   and double text size, can someone still distinguish the two people,
   read the citation and reach both actions? Compare with an ordinary
   hardening review. Keep only if it finds a new reproducible failure
   or makes the same check easier to repeat. Keep the switch out of the app.
2. **User Interview Guide** (Apache-2.0). Use only to review the
   [first visit](../research/0083-doop-trial.md#first-visit-session-pending)
   debrief. Observe the task first. Replace “Did you notice neither
   profile changed?” with “What changed when you saved that?” Ask
   “Where would you look for it now?” before revealing the answer.
   Compare the two guides for leading questions, privacy and missing
   probes. All five referenced guides exist. Skip the optional vendor
   suggestion and keep family material out of external tools.

## Paired trial

One reviewer applied both sets of instructions to the same materials.
This was a comparison of methods with prior knowledge of the candidates.
It cannot show which defects an independent reviewer would have missed.
Neither candidate was installed. No participant or real family data was used.

### Bell comparison

Used an isolated copy of the earlier standalone research desk in Chrome.
The hosted Doop screens and Storybook components were outside this run.
The copy selects fictional values before rendering the same HTML and CSS
in a frame. Its URL remembers the selected data, text size and direction.
The original is static, so this tests presentation only. It has no
schema limits, live data binding, variable-length lists or separate dark
theme. The two cousins and two excerpt rows stay fixed.

| Data switch | Inputs and results |
| --- | --- |
| Demo data | Original Bell comparison. No page overflow. At 390 px with doubled text the initials exceeded their box by 2 px. |
| Names | Both cousins named Alexandre Boudreaux-Wiśniewski, French and Arabic parent names, unknown second birth year and age, longer status and one initial. No page overflow. At 941 px with doubled text the branches exceeded their grid by 39 px. |
| Locator | Appended one unbroken fictional census identifier ending in Image00087 to Sheet 4. Page and citation preview overflowed in all 32 cases. |
| Worst case | Combined names and locator. Reproduced both failures. The saved citation retained the identifier suffix in every case. |

The existing Impeccable hardening checklist already covers long and short
names, missing data, mixed scripts and text scaling. Genealogy UX adds the
need to distinguish namesakes and preserve uncertainty. Break UI adds a
repeatable switch and a field inventory that explicitly calls out identifiers.
The useful extra test was isolating the locator from the names. The same
measurements were used in both reviews. Avoid attributing every finding
to the new skill.

Each dataset ran at 320, 390, 941 and 1360 px, with normal and doubled
root font size, both text directions and both system color preferences.
Those 128 combinations include repeated visual states. Setting direction
does not verify a translation. Programmatic save and undo restored the
citation action in all 128 runs. Pointer clicks also worked with combined
data at each width, using doubled text at 320 and 941 px.

| Severity | Reproduction and proposed change in the standalone desk |
| --- | --- |
| Broken | At 390 px the locator added 173 px of page width and overflowed the preview quote by 409 px. Allow wrapping inside the full identifier in `.source span`, `.folio` and `blockquote` (index.html line 4). Keep the distinguishing suffix available. |
| Fragile | At 941 px and doubled text the name crossed the pedigree background. Extend the narrow layout’s zero-minimum columns and emergency wrapping to `.branches` (lines 2 and 10). Keep both parent labels visible. |
| Minor | Check the initials at 390 px with doubled text. Let `.avatar` grow with the text (lines 1 and 6). The small measurement alone does not establish illegibility. |

Temporarily applying the locator and grid changes in memory cleared the
measured overflows at 390 px normal and 941 px doubled with combined data.
Removing them restored the failures. No fixes were applied to the original.
Recommend Break UI for occasional component checks. Repeat on a real
data-bound story before making it a project dependency.

### First visit debrief

The existing [first visit](../research/0083-doop-trial.md#first-visit-session-pending)
already separates facilitator answers and prioritizes mistaken identity
and access. UX Writing and Genealogy UX favor short prompts about the
consequences. User Interview Guide adds a stronger link to a specific
moment and separates observation from interpretation. It also cautions
against replacing a task observation with an interview.

| Existing closing prompt | Candidate revision | Reason |
| --- | --- | --- |
| Where did you hesitate? | Walk me through what happened after you saved the reference. | Avoid assuming hesitation. |
| Was there anything you expected to find elsewhere? | Where did you look first? | Compare recall with the observed first choice. |
| What would you want to be sure of before trying this with your own family? | When you kept Jo’s words, what did you think she could see? | Use a fictional event and avoid soliciting family details. |

**Optional five-minute moderator card.** Before the session explain who
will see notes and how long they will be kept. Ask permission to take
notes, allow skipping or stopping, and use no recording. Observe the
tasks first. Skip a question if the participant already answered it.

1. Allow two minutes for the saved reference. Ask what happened, then
   “What on the screen gave you that impression?” If the participant
   never saved, ask about the last action they took instead.
2. Allow two minutes for Jo’s access. Ask the revised question only if
   they kept the note. Otherwise ask what they expected at the decision
   point. Leave the answer key hidden.
3. Allow a minute for “What else stood out?” Afterward separate the
   observed action, participant’s words, facilitator interpretation and
   one alternative explanation, such as a prototype reset.

Borrow the event-based probes and the separate evidence fields. Defer
installation until repeated interviews justify a dedicated guide.
Participant comprehension and the quality of answers remain untested.

## What to take from the other candidates

| Candidate | Recommendation for this project |
| --- | --- |
| Emil Design Engineering, Review Animations and Interrupt UI (MIT) | At implementation, try closing the source drawer mid-transition, opening it again with the keyboard and repeating with reduced motion. Check focus and repeated activation. The frame player cannot establish component behavior. |
| Building Components (Apache-2.0) | All 15 reference paths were present. Consult composition and state guidance when implementing the source dialog. Keep React Aria responsible for keyboard and focus behavior. Skip publishing guidance for now. |
| UI UX Pro Max (MIT) | Its broad design selection workflow and Python search overlap the Bell trial and the accepted component foundation. The interface palette and typefaces remain open. Skip the alternative copies too. |
| Minimalist UI | The listing prescribes a palette, layout and icon exclusions. The inspected upstream main tree did not contain a separate minimalist-ui skill. Avoid making those constraints project rules. |
| UX Heuristics (MIT) and OM UX Review PR | Borrow severity and the evidence, trade-off and acceptance test for a finding. A wrong identity link outweighs a spacing defect regardless of an aggregate score. |
| Navigation Patterns and Form Design (MIT) | Check the return destination from each census entry point and keep field labels visible. Preserve “about 1891” and the original source text even when a standard date control would require a precise day. |
| Feedback Patterns and Error Handling UX (MIT) | Distinguish queued, synchronized and rejected changes. Keep undo reachable from Print 04 when a toast expires. Preserve the draft after a failed save and keep source text out of diagnostics. |
| Search UX (MIT) | Borrow suggestions for recovering from zero matches. Skip its query logging advice. A search can reveal a living relative or a private hypothesis. |
| Journey Map and Card Sort Analysis | Wait for observations or actual sorting data. Do not infer relatives’ feelings from mock screens. |

## Coverage and limits

On 19 December 2026, `npx skills find design`, `npx skills find ui`
and `npx skills find ux` each returned 100 results. Deduplicating by
listing URL gave 251 entries. The letters D, I and X below identify
those searches respectively. Similar titles from different publishers
remain separate. Counts describe this sample, not the whole registry.

Read registry descriptions or previews for 205 entries. For the other
46, direct publisher checks found 44 skill files, one index description
(ThinkUI) and one unresolved entry (Outclass). For 33 GitHub candidates
also retrieved the complete entry file at the linked revision. These
links point to the inspected revision where available, otherwise to the
listing or publisher. License notes describe inspected repositories.
A listing screen cannot establish safety, compatibility or effectiveness.
No downloaded skill scripts were run.

### Trial completed (2)

See the results above for the two isolated trials.

- [break-ui](https://github.com/emilkowalski/skills/blob/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/break-ui/SKILL.md) · emilkowalski/skills · DI
- [user-interview-guide](https://github.com/uxpilot-ai/user-interview-skill/blob/7f550e1019bf35375cfa7ff704e35481d4e0268e/skills/user-interview-guide/SKILL.md) · uxpilot-ai/user-interview-skill · X

### Revisit at implementation (7)

Useful once components, live movement or device builds can actually be exercised.

- [emil-design-eng](https://github.com/emilkowalski/skills/blob/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/emil-design-eng/SKILL.md) · emilkowalski/skills · DI
- [review-animations](https://github.com/emilkowalski/skills/blob/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/review-animations/SKILL.md) · emilkowalski/skills · D
- [building-components](https://github.com/vercel/components.build/blob/0861fbcfe4f78c50eaafc202f5fb7661d641ddff/skills/building-components/SKILL.md) · vercel/components.build · I
- [argent-test-ui-flow](https://skills.sh/software-mansion/argent/argent-test-ui-flow) · software-mansion/argent · I
- [interrupt-ui](https://github.com/emilkowalski/skills/blob/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/interrupt-ui/SKILL.md) · emilkowalski/skills · I
- [vercel-react-view-transitions](https://skills.sh/vercel-labs/agent-skills/vercel-react-view-transitions) · vercel-labs/agent-skills · I
- [dogfood](https://github.com/callstack/agent-device/blob/de4f634b65605b7b40a67de0479aae5e6d0d1c5b/skills/dogfood/SKILL.md) · callstack/agent-device · X

### Borrow a check (7)

Use the specific ideas below during a review. No persistent instructions needed.

- [ux-heuristics](https://github.com/wondelai/skills/blob/a060189f9381540537d899f44761ed08e5e7fa53/plugins/ux-design/skills/ux-heuristics/SKILL.md) · wondelai/skills · X
- [om-ux-review-pr](https://skills.sh/open-mercato/skills/om-ux-review-pr) · open-mercato/skills · X
- [error-handling-ux](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/interaction-design/skills/error-handling-ux/SKILL.md) · owl-listener/designer-skills · X
- [search-ux](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/interaction-design/skills/search-ux/SKILL.md) · owl-listener/designer-skills · X
- [form-design](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/interaction-design/skills/form-design/SKILL.md) · owl-listener/designer-skills · X
- [feedback-patterns](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/interaction-design/skills/feedback-patterns/SKILL.md) · owl-listener/designer-skills · X
- [navigation-patterns](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/interaction-design/skills/navigation-patterns/SKILL.md) · owl-listener/designer-skills · X

### Wait for research data (6)

Use only after collecting observations, actual groupings or a new research question. Avoid invented participant reactions.

- [lean-ux](https://skills.sh/wondelai/skills/lean-ux) · wondelai/skills · X
- [lean-ux-canvas](https://github.com/deanpeters/product-manager-skills/blob/222e27f4101d38146583874a92720593679dd809/plugins/pm-define/skills/lean-ux-canvas/SKILL.md) · deanpeters/product-manager-skills · X
- [journey-map](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/design-research/skills/journey-map/SKILL.md) · owl-listener/designer-skills · X
- [competitive-analysis](https://skills.sh/owl-listener/designer-skills/competitive-analysis) · owl-listener/designer-skills · X
- [card-sort-analysis](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/design-research/skills/card-sort-analysis/SKILL.md) · owl-listener/designer-skills · X
- [metrics-definition](https://skills.sh/owl-listener/designer-skills/metrics-definition) · owl-listener/designer-skills · X

### Covered (36)

Already available locally or closely overlaps the installed critique, typography, accessibility, copy, prototyping or browser checks.

- [web-design-guidelines](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines) · vercel-labs/agent-skills · DIX
- [frontend-design](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design/SKILL.md) · anthropics/skills · DI
- [apple-design](https://skills.sh/emilkowalski/skills/apple-design) · emilkowalski/skills · DI
- [tailwind-design-system](https://skills.sh/wshobson/agents/tailwind-design-system) · wshobson/agents · D
- [interface-design](https://github.com/dammyjay93/interface-design/blob/2f9be3206855bcb2d1d0af262c8bae25cba6658d/.claude/skills/interface-design/SKILL.md) · dammyjay93/interface-design · D
- [frontend-design](https://skills.sh/pbakaus/impeccable/frontend-design) · pbakaus/impeccable · D
- [prototype](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/prototype/SKILL.md) · mattpocock/skills · DI
- [impeccable](https://skills.sh/pbakaus/impeccable/impeccable) · pbakaus/impeccable · DIX
- [shadcn](https://skills.sh/shadcn-ui/ui/shadcn) · shadcn-ui/ui · DI
- [animation-vocabulary](https://skills.sh/emilkowalski/skills/animation-vocabulary) · emilkowalski/skills · D
- [critique](https://skills.sh/pbakaus/impeccable/critique) · pbakaus/impeccable · DX
- [audit](https://skills.sh/pbakaus/impeccable/audit) · pbakaus/impeccable · D
- [animate](https://skills.sh/pbakaus/impeccable/animate) · pbakaus/impeccable · D
- [adapt](https://skills.sh/pbakaus/impeccable/adapt) · pbakaus/impeccable · D
- [colorize](https://skills.sh/pbakaus/impeccable/colorize) · pbakaus/impeccable · D
- [bolder](https://skills.sh/pbakaus/impeccable/bolder) · pbakaus/impeccable · D
- [distill](https://skills.sh/pbakaus/impeccable/distill) · pbakaus/impeccable · D
- [quieter](https://skills.sh/pbakaus/impeccable/quieter) · pbakaus/impeccable · D
- [frontend-ui-engineering](https://github.com/addyosmani/agent-skills/blob/6d9652ef3c1d10676d2bd61284e66c86cd3c6b41/skills/frontend-ui-engineering/SKILL.md) · addyosmani/agent-skills · I
- [better-ui](https://github.com/jakubkrehel/skills/blob/2c72762dbc0c87b787ee4ec3e8c9de2579e57c5a/skills/better-ui/SKILL.md) · jakubkrehel/skills · I
- [baseline-ui](https://skills.sh/ibelick/ui-skills/baseline-ui) · ibelick/ui-skills · I
- [shadcn-ui](https://skills.sh/giuseppe-trisciuoglio/developer-kit/shadcn-ui) · giuseppe-trisciuoglio/developer-kit · I
- [webapp-testing](https://skills.sh/anthropics/skills/webapp-testing) · anthropics/skills · I
- [ux-copy](https://skills.sh/anthropics/knowledge-work-plugins/ux-copy) · anthropics/knowledge-work-plugins · X
- [ux-writing](https://skills.sh/content-designer/ux-writing-skill/ux-writing) · content-designer/ux-writing-skill · X
- [ux-audit](https://github.com/jezweb/claude-skills/blob/1260fa7439b36b18dbf16648ccc7fb44783f6c23/plugins/dev-tools/skills/ux-audit/SKILL.md) · jezweb/claude-skills · X
- [ux-designer](https://github.com/szilu/ux-designer-skill/blob/342ccb82d01fed36905f8083e97d1f690188acdc/SKILL.md) · szilu/ux-designer-skill · X
- [clarify](https://skills.sh/pbakaus/impeccable/clarify) · pbakaus/impeccable · X
- [shape](https://skills.sh/pbakaus/impeccable/shape) · pbakaus/impeccable · X
- [apple-design](https://skills.sh/dickwu/apple-design-skill/apple-design) · dickwu/apple-design-skill · X
- [refactoring-ui](https://github.com/wondelai/skills/blob/a060189f9381540537d899f44761ed08e5e7fa53/plugins/ux-design/skills/refactoring-ui/SKILL.md) · wondelai/skills · X
- [playwright-skill](https://skills.sh/lackeyjb/playwright-skill/playwright-skill) · lackeyjb/playwright-skill · X
- [design-everyday-things](https://github.com/wondelai/skills/blob/a060189f9381540537d899f44761ed08e5e7fa53/design-everyday-things/SKILL.md) · wondelai/skills · X
- [userinterface-wiki](https://github.com/raphaelsalaja/userinterface-wiki/blob/256a954080c8bcf1b1ceb1e2a4079d1f24cf593a/skills/SKILL.md) · raphaelsalaja/userinterface-wiki · X
- [evaluate](https://skills.sh/ghaida/intent/evaluate) · ghaida/intent · X
- [typeui-fundamentals](https://skills.sh/bergside/typeui/typeui-fundamentals) · bergside/typeui · X

### Competing design direction (32)

Would introduce another aesthetic, library selection process, brand or design system alongside the accepted one.

- [design-mobile-apps](https://github.com/designed-by-ai/skills/blob/f47b51b1bccec1eb6394709edd0230db0c32863f/skills/design-mobile-apps/SKILL.md) · designed-by-ai/skills · D
- [design-taste-frontend](https://skills.sh/leonxlnx/taste-skill/design-taste-frontend) · leonxlnx/taste-skill · D
- [high-end-visual-design](https://skills.sh/leonxlnx/taste-skill/high-end-visual-design) · leonxlnx/taste-skill · DIX
- [design-taste-frontend-v1](https://skills.sh/leonxlnx/taste-skill/design-taste-frontend-v1) · leonxlnx/taste-skill · D
- [design](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/design) · nextlevelbuilder/ui-ux-pro-max-skill · DIX
- [huashu-design](https://skills.sh/alchaincyf/huashu-design/huashu-design) · alchaincyf/huashu-design · D
- [design-system](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/design-system) · nextlevelbuilder/ui-ux-pro-max-skill · DIX
- [brand-guidelines](https://skills.sh/anthropics/skills/brand-guidelines) · anthropics/skills · D
- [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/04665d8cfaaa4d2ea8e87f759de2cd3a95b3d05f/.claude/skills/ui-ux-pro-max/SKILL.md) · nextlevelbuilder/ui-ux-pro-max-skill · DIX
- [gpt-taste](https://skills.sh/leonxlnx/taste-skill/gpt-taste) · leonxlnx/taste-skill · D
- [hallmark](https://github.com/nutlope/hallmark/blob/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark/SKILL.md) · nutlope/hallmark · D
- [learn-taste](https://skills.sh/emilkowalski/skills/learn-taste) · emilkowalski/skills · D
- [minimalist-ui](https://skills.sh/leonxlnx/taste-skill/minimalist-ui) · leonxlnx/taste-skill · I
- [industrial-brutalist-ui](https://skills.sh/leonxlnx/taste-skill/industrial-brutalist-ui) · leonxlnx/taste-skill · I
- [pick-ui-library](https://skills.sh/emilkowalski/skills/pick-ui-library) · emilkowalski/skills · I
- [ckmui-styling](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ckmui-styling) · nextlevelbuilder/ui-ux-pro-max-skill · IX
- [mobile-app-ui-design](https://skills.sh/ceorkm/mobile-app-ui-design/mobile-app-ui-design) · ceorkm/mobile-app-ui-design · IX
- [ckmdesign-system](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ckmdesign-system) · nextlevelbuilder/ui-ux-pro-max-skill · IX
- [ckmdesign](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ckmdesign) · nextlevelbuilder/ui-ux-pro-max-skill · IX
- [liquid-glass-design](https://skills.sh/affaan-m/ecc/liquid-glass-design) · affaan-m/ecc · I
- [ckmbrand](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ckmbrand) · nextlevelbuilder/ui-ux-pro-max-skill · IX
- [antislop-ui](https://github.com/miqdadbadjuber/anti-slop/blob/37bbd153a9b41714acf04772ed0b6cb20660a234/skills/antislop-ui/SKILL.md) · miqdadbadjuber/anti-slop · I
- [bencium-innovative-ux-designer](https://skills.sh/bencium/bencium-marketplace/bencium-innovative-ux-designer) · bencium/bencium-marketplace · X
- [bencium-controlled-ux-designer](https://skills.sh/bencium/bencium-marketplace/bencium-controlled-ux-designer) · bencium/bencium-marketplace · X
- [ux-designer](https://skills.sh/shubhamsaboo/awesome-llm-apps/ux-designer) · shubhamsaboo/awesome-llm-apps · X
- [ui-ux-designer](https://skills.sh/sickn33/agentic-awesome-skills/ui-ux-designer) · sickn33/agentic-awesome-skills · X
- [frontend-design-ui-ux](https://skills.sh/ulpi-io/skills/frontend-design-ui-ux) · ulpi-io/skills · X
- [lucian-uxui](https://skills.sh/seokwoooo/lucian-uxui/lucian-uxui) · seokwoooo/lucian-uxui · X
- [frontend-ui-ux-engineer](https://skills.sh/404kidwiz/claude-supercode-skills/frontend-ui-ux-engineer) · 404kidwiz/claude-supercode-skills · X
- [ui-ux-designer](https://skills.sh/lotosbin/claude-skills/ui-ux-designer) · lotosbin/claude-skills · X
- [steve-jobs-design-review](https://skills.sh/wondelai/skills/steve-jobs-design-review) · wondelai/skills · X
- [bmad-creative-agent-director](https://skills.sh/bmad-code-org/bmad-method/bmad-creative-agent-director) · bmad-code-org/bmad-method · X

### Prefer the primary or current version (4)

Alternate publishers, legacy entries or duplicates of a capability screened elsewhere. No assumption of identical files.

- [redesign-existing-projects](https://skills.sh/leonxlnx/taste-skill/redesign-existing-projects) · leonxlnx/taste-skill · D
- [ui-ux-pro-max](https://skills.sh/kimny1143/claude-code-template/ui-ux-pro-max) · kimny1143/claude-code-template · X
- [ui-ux-pro-max](https://skills.sh/sickn33/agentic-awesome-skills/ui-ux-pro-max) · sickn33/agentic-awesome-skills · X
- [ui-ux-pro-max](https://skills.sh/davila7/claude-code-templates/ui-ux-pro-max) · davila7/claude-code-templates · X

### Extra service or tool (23)

Depends on or promotes a different editor, reference service, capture workflow, testing tool or artifact format. Avoid sending family material.

- [stitch-design-taste](https://skills.sh/leonxlnx/taste-skill/stitch-design-taste) · leonxlnx/taste-skill · D
- [ui-design](https://github.com/uxpilot-ai/frontend-design-skill/blob/bb66c42c14385784d196b8b5c833946f082957f0/skills/ui-design/SKILL.md) · uxpilot-ai/frontend-design-skill · DIX
- [design-md](https://skills.sh/google-labs-code/stitch-skills/design-md) · google-labs-code/stitch-skills · D
- [extract-design-system](https://github.com/arvindrk/extract-design-system/blob/1873741ba8dea755e35e6e15134f7918cd58e036/skills/extract-design-system/SKILL.md) · arvindrk/extract-design-system · D
- [firecrawl-website-design-clone](https://skills.sh/firecrawl/firecrawl-workflows/firecrawl-website-design-clone) · firecrawl/firecrawl-workflows · D
- [sleek-design-mobile-apps](https://skills.sh/sleekdotdesign/agent-skills/sleek-design-mobile-apps) · sleekdotdesign/agent-skills · D
- [ui-taste](https://uizze.sh/.well-known/skills/ui-taste/SKILL.md) · uizze.sh · DI
- [uizze-ui](https://skills.sh/uizze/uizze/uizze-ui) · uizze/uizze · DIX
- [enhance-prompt](https://skills.sh/google-labs-code/stitch-skills/enhance-prompt) · google-labs-code/stitch-skills · DIX
- [reactcomponents](https://skills.sh/google-labs-code/stitch-skills/reactcomponents) · google-labs-code/stitch-skills · D
- [firecrawl-workflows](https://skills.sh/firecrawl/firecrawl-workflows/firecrawl-workflows) · firecrawl/firecrawl-workflows · D
- [web-artifacts-builder](https://skills.sh/anthropics/skills/web-artifacts-builder) · anthropics/skills · I
- [image-to-ui](https://skills.sh/uizze/uizze/image-to-ui) · uizze/uizze · I
- [thinkui](https://thinkui.xyz/.well-known/skills/index.json) · thinkui.xyz · I
- [shadcn-ui](https://skills.sh/google-labs-code/stitch-skills/shadcn-ui) · google-labs-code/stitch-skills · I
- [build-design](https://skills.sh/jakubkrehel/skills/build-design) · jakubkrehel/skills · I
- [anti-ui-slop](https://uizze.com/.well-known/skills/anti-ui-slop/SKILL.md) · uizze.com · I
- [ui-radar](https://uizze.com/.well-known/skills/ui-radar/SKILL.md) · uizze.com · I
- [penpot-uiux-design](https://skills.sh/github/awesome-copilot/penpot-uiux-design) · github/awesome-copilot · X
- [firecrawl-demo-walkthrough](https://skills.sh/firecrawl/firecrawl-workflows/firecrawl-demo-walkthrough) · firecrawl/firecrawl-workflows · X
- [stitch-design](https://skills.sh/google-labs-code/stitch-skills/stitch-design) · google-labs-code/stitch-skills · X
- [ui-test](https://skills.sh/browserbase/skills/ui-test) · browserbase/skills · X
- [muapi-ui-design](https://skills.sh/samuraigpt/generative-media-skills/muapi-ui-design) · samuraigpt/generative-media-skills · X

### Different stack or platform (31)

Outside the current TanStack web and React Aria implementation path.

- [ios-design](https://uizze.sh/.well-known/skills/ios-design/SKILL.md) · uizze.sh · DIX
- [golang-design-patterns](https://skills.sh/samber/cc-skills-golang/golang-design-patterns) · samber/cc-skills-golang · D
- [azure-enterprise-infra-planner](https://skills.sh/microsoft/azure-skills/azure-enterprise-infra-planner) · microsoft/azure-skills · D
- [azure-kubernetes](https://skills.sh/microsoft/azure-skills/azure-kubernetes) · microsoft/azure-skills · D
- [lark-event](https://open.feishu.cn/.well-known/skills/lark-event/SKILL.md) · open.feishu.cn · D
- [firebase-data-connect](https://skills.sh/firebase/agent-skills/firebase-data-connect) · firebase/agent-skills · D
- [lark-apps](https://open.feishu.cn/.well-known/skills/lark-apps/SKILL.md) · open.feishu.cn · DI
- [figma](https://skills.sh/heygen-com/hyperframes/figma) · heygen-com/hyperframes · D
- [lark-event](https://skills.sh/larksuite/cli/lark-event) · larksuite/cli · D
- [lark-apps](https://skills.sh/larksuite/cli/lark-apps) · larksuite/cli · DI
- [write-swift](https://skills.sh/emilkowalski/skills/write-swift) · emilkowalski/skills · D
- [flutter-add-widget-preview](https://skills.sh/flutter/agent-plugins/flutter-add-widget-preview) · flutter/agent-plugins · D
- [sanity-best-practices](https://skills.sh/sanity-io/agent-toolkit/sanity-best-practices) · sanity-io/agent-toolkit · D
- [clerk-custom-ui](https://skills.sh/clerk/skills/clerk-custom-ui) · clerk/skills · I
- [building-native-ui](https://skills.sh/expo/skills/building-native-ui) · expo/skills · I
- [flutter-build-responsive-layout](https://skills.sh/flutter/agent-plugins/flutter-build-responsive-layout) · flutter/agent-plugins · I
- [expo-native-ui](https://skills.sh/expo/skills/expo-native-ui) · expo/skills · I
- [expo-ui](https://skills.sh/expo/skills/expo-ui) · expo/skills · I
- [heroui-react](https://skills.sh/heroui-inc/heroui/heroui-react) · heroui-inc/heroui · I
- [game-ui-ux](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/game-ui-ux) · gamedev-skills/awesome-gamedev-agent-skills · IX
- [migrate-radix-to-base](https://skills.sh/shadcn-ui/ui/migrate-radix-to-base) · shadcn-ui/ui · I
- [godot-ui-control](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/godot-ui-control) · gamedev-skills/awesome-gamedev-agent-skills · I
- [roblox-ui](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/roblox-ui) · gamedev-skills/awesome-gamedev-agent-skills · I
- [swiftui-patterns](https://skills.sh/affaan-m/ecc/swiftui-patterns) · affaan-m/ecc · I
- [ai-sdk](https://skills.sh/vercel/ai/ai-sdk) · vercel/ai · I
- [react](https://skills.sh/vercel-labs/json-render/react) · vercel-labs/json-render · I
- [core](https://skills.sh/vercel-labs/json-render/core) · vercel-labs/json-render · I
- [ai-elements](https://skills.sh/vercel/ai-elements/ai-elements) · vercel/ai-elements · I
- [ui-uitk](https://skills.sh/unity-technologies/skills/ui-uitk) · unity-technologies/skills · X
- [sag](https://skills.sh/openclaw/openclaw/sag) · openclaw/openclaw · X
- [template-builder-ui](https://skills.sh/sentdm/sent-plugin/template-builder-ui) · sentdm/sent-plugin · X

### Different objective (35)

Conversion, growth, campaign artwork, video or publishing work would distract from evaluating the research desk.

- [canvas-design](https://skills.sh/anthropics/skills/canvas-design) · anthropics/skills · D
- [landing-page-design](https://skills.sh/101-skills/superpowers/landing-page-design) · 101-skills/superpowers · D
- [banner-design](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/banner-design) · nextlevelbuilder/ui-ux-pro-max-skill · DIX
- [landing-page-design](https://skills.sh/magentosh/superpowers/landing-page-design) · magentosh/superpowers · D
- [landing-page-design](https://skills.sh/qu-skills/superpowers/landing-page-design) · qu-skills/superpowers · D
- [landing-page-design](https://skills.sh/skills-shell/superpowers/landing-page-design) · skills-shell/superpowers · D
- [motion-design](https://skills.sh/lottiefiles/motion-design-skill/motion-design) · lottiefiles/motion-design-skill · D
- [landing-page-design](https://skills.sh/beltsh/superpowers/landing-page-design) · beltsh/superpowers · D
- [landing-page-design](https://skills.sh/bankai-skills/superpowers/landing-page-design) · bankai-skills/superpowers · D
- [landing-page-design](https://skills.sh/its-a-skill-issue/superpowers/landing-page-design) · its-a-skill-issue/superpowers · D
- [sales-comp-design](https://skills.sh/mbfinotti/sales-skills/sales-comp-design) · mbfinotti/sales-skills · D
- [landing-page-design](https://skills.sh/inference-sh/skills/landing-page-design) · inference-sh/skills · D
- [youtube-thumbnail-design](https://skills.sh/inference-sh/skills/youtube-thumbnail-design) · inference-sh/skills · D
- [character-design-sheet](https://skills.sh/inference-sh/skills/character-design-sheet) · inference-sh/skills · D
- [landing-page-design](https://skills.sh/skills-101/superpowers/landing-page-design) · skills-101/superpowers · D
- [hyperframes-animation](https://skills.sh/heygen-com/hyperframes/hyperframes-animation) · heygen-com/hyperframes · D
- [hyperframes-creative](https://skills.sh/heygen-com/hyperframes/hyperframes-creative) · heygen-com/hyperframes · D
- [talking-head-recut](https://skills.sh/heygen-com/hyperframes/talking-head-recut) · heygen-com/hyperframes · D
- [post-purchase-upsell-flow](https://skills.sh/autonnel/autonnel-skills/post-purchase-upsell-flow) · autonnel/autonnel-skills · D
- [revops](https://skills.sh/coreyhaines31/marketingskills/revops) · coreyhaines31/marketingskills · D
- [image](https://skills.sh/coreyhaines31/marketingskills/image) · coreyhaines31/marketingskills · D
- [emails](https://skills.sh/coreyhaines31/marketingskills/emails) · coreyhaines31/marketingskills · D
- [offers](https://skills.sh/coreyhaines31/marketingskills/offers) · coreyhaines31/marketingskills · D
- [slides](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/slides) · nextlevelbuilder/ui-ux-pro-max-skill · DIX
- [ckmbanner-design](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ckmbanner-design) · nextlevelbuilder/ui-ux-pro-max-skill · IX
- [ckmslides](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ckmslides) · nextlevelbuilder/ui-ux-pro-max-skill · IX
- [hooked-ux](https://skills.sh/wondelai/skills/hooked-ux) · wondelai/skills · X
- [cro-methodology](https://skills.sh/wondelai/skills/cro-methodology) · wondelai/skills · X
- [improve-retention](https://skills.sh/wondelai/skills/improve-retention) · wondelai/skills · X
- [drive-motivation](https://skills.sh/wondelai/skills/drive-motivation) · wondelai/skills · X
- [ads-landing](https://skills.sh/agricidaniel/claude-ads/ads-landing) · agricidaniel/claude-ads · X
- [cold-start-problem](https://skills.sh/wondelai/skills/cold-start-problem) · wondelai/skills · X
- [improve-website](https://skills.sh/wondelai/skills/improve-website) · wondelai/skills · X
- [create-website](https://skills.sh/wondelai/skills/create-website) · wondelai/skills · X
- [grow-app](https://skills.sh/wondelai/skills/grow-app) · wondelai/skills · X

### Different process (29)

Planning, code design, project management or broad review processes duplicate established work or answer a different question.

- [codebase-design](https://skills.sh/mattpocock/skills/codebase-design) · mattpocock/skills · D
- [design-an-interface](https://skills.sh/mattpocock/skills/design-an-interface) · mattpocock/skills · D
- [design-doc-mermaid](https://skills.sh/spillwavesolutions/design-doc-mermaid/design-doc-mermaid) · spillwavesolutions/design-doc-mermaid · D
- [api-and-interface-design](https://skills.sh/addyosmani/agent-skills/api-and-interface-design) · addyosmani/agent-skills · D
- [diagram-design](https://skills.sh/cathrynlavery/diagram-design/diagram-design) · cathrynlavery/diagram-design · D
- [writing-design-docs](https://skills.sh/riekelt/technical-writer/writing-design-docs) · riekelt/technical-writer · D
- [bmad-agent-ux-designer](https://skills.sh/bmad-code-org/bmad-method/bmad-agent-ux-designer) · bmad-code-org/bmad-method · DX
- [supabase-postgres-best-practices](https://skills.sh/supabase/agent-skills/supabase-postgres-best-practices) · supabase/agent-skills · D
- [grill-me](https://skills.sh/mattpocock/skills/grill-me) · mattpocock/skills · D
- [grill-with-docs](https://skills.sh/mattpocock/skills/grill-with-docs) · mattpocock/skills · D
- [mcp-builder](https://skills.sh/anthropics/skills/mcp-builder) · anthropics/skills · D
- [cloudflare-one](https://skills.sh/cloudflare/skills/cloudflare-one) · cloudflare/skills · D
- [documentation-and-adrs](https://skills.sh/addyosmani/agent-skills/documentation-and-adrs) · addyosmani/agent-skills · D
- [bmad-ux](https://skills.sh/bmad-code-org/bmad-method/bmad-ux) · bmad-code-org/bmad-method · X
- [om-ux-setup](https://skills.sh/open-mercato/skills/om-ux-setup) · open-mercato/skills · X
- [agentic-ux-design-relationship-centric-interfaces](https://skills.sh/bencium/bencium-marketplace/agentic-ux-design-relationship-centric-interfaces) · bencium/bencium-marketplace · X
- [om-ux-shape](https://skills.sh/open-mercato/skills/om-ux-shape) · open-mercato/skills · X
- [conversational-ux](https://github.com/owl-listener/designer-skills/blob/42241ae6e1f74a536a731923b4ea3ec24a3a6a43/interaction-design/skills/conversational-ux/SKILL.md) · owl-listener/designer-skills · X
- [bmad-agent-po](https://skills.sh/bmad-code-org/bmad-method/bmad-agent-po) · bmad-code-org/bmad-method · X
- [bmad-correct-course](https://skills.sh/bmad-code-org/bmad-method/bmad-correct-course) · bmad-code-org/bmad-method · X
- [decision-doc-sync](https://skills.sh/c3sc0-v4113/scaffold/decision-doc-sync) · c3sc0-v4113/scaffold · X
- [principle-experience-first](https://skills.sh/cursor/plugins/principle-experience-first) · cursor/plugins · X
- [review-team](https://skills.sh/cline/skills/review-team) · cline/skills · X
- [scope-triage](https://skills.sh/sentimony/skills/scope-triage) · sentimony/skills · X
- [improve-code-quality](https://skills.sh/wondelai/skills/improve-code-quality) · wondelai/skills · X
- [remove-technical-debt](https://skills.sh/wondelai/skills/remove-technical-debt) · wondelai/skills · X
- [improve-app](https://skills.sh/wondelai/skills/improve-app) · wondelai/skills · X
- [renaissance-architecture](https://skills.sh/bencium/bencium-marketplace/renaissance-architecture) · bencium/bencium-marketplace · X
- [control-cli](https://skills.sh/cursor/plugins/control-cli) · cursor/plugins · X

### Unreviewed setup scripts (38)

These domain listings direct the reader to resolve project configuration. Avoid running additional setup for subjects already covered by first-party or local guidance.

- [tailwind-design-system](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-design-system/SKILL.md) · shadcn-tokens-ui.surge.sh · DI
- [web-design-guidelines](https://vercel-react-kit.surge.sh/.well-known/skills/web-design-guidelines/SKILL.md) · vercel-react-kit.surge.sh · DX
- [tailwind-shadcn-design-system](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-shadcn-design-system/SKILL.md) · shadcn-tokens-ui.surge.sh · DI
- [youtube-thumbnail-design](https://seo-audit-pro.surge.sh/.well-known/skills/youtube-thumbnail-design/SKILL.md) · seo-audit-pro.surge.sh · D
- [ui](https://shadcn-tokens-ui.surge.sh/.well-known/skills/ui/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [ui-taste](https://shadcn-tokens-ui.surge.sh/.well-known/skills/ui-taste/SKILL.md) · shadcn-tokens-ui.surge.sh · IX
- [anti-ui-slop](https://shadcn-tokens-ui.surge.sh/.well-known/skills/anti-ui-slop/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [accessible-ui-aria](https://shadcn-tokens-ui.surge.sh/.well-known/skills/accessible-ui-aria/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [shadcn-ui](https://shadcn-tokens-ui.surge.sh/.well-known/skills/shadcn-ui/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [ui-ux-pro-max](https://vercel-react-kit.surge.sh/.well-known/skills/ui-ux-pro-max/SKILL.md) · vercel-react-kit.surge.sh · IX
- [empty-state-ui](https://shadcn-tokens-ui.surge.sh/.well-known/skills/empty-state-ui/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [tailwind-css](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-css/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [tailwind-v4-theme](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-v4-theme/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [claude-artifacts-ui](https://claude-agent-kit.surge.sh/.well-known/skills/claude-artifacts-ui/SKILL.md) · claude-agent-kit.surge.sh · I
- [mcp-apps-builder](https://mcp-server-pro.surge.sh/.well-known/skills/mcp-apps-builder/SKILL.md) · mcp-server-pro.surge.sh · I
- [css](https://shadcn-tokens-ui.surge.sh/.well-known/skills/css/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [style-dictionary-tokens](https://shadcn-tokens-ui.surge.sh/.well-known/skills/style-dictionary-tokens/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [tailwind-responsive-grid](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-responsive-grid/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [tailwind-animations](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-animations/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [tailwind-flexbox-patterns](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-flexbox-patterns/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [tailwind-typography-prose](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-typography-prose/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [tailwind-custom-plugins](https://shadcn-tokens-ui.surge.sh/.well-known/skills/tailwind-custom-plugins/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [admin-panel-shadcn](https://shadcn-tokens-ui.surge.sh/.well-known/skills/admin-panel-shadcn/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [auth-forms-shadcn](https://shadcn-tokens-ui.surge.sh/.well-known/skills/auth-forms-shadcn/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [figma](https://shadcn-tokens-ui.surge.sh/.well-known/skills/figma/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [design](https://shadcn-tokens-ui.surge.sh/.well-known/skills/design/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [design-mobile-apps](https://shadcn-tokens-ui.surge.sh/.well-known/skills/design-mobile-apps/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [cva-class-variance](https://shadcn-tokens-ui.surge.sh/.well-known/skills/cva-class-variance/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [clsx-tailwind-merge](https://shadcn-tokens-ui.surge.sh/.well-known/skills/clsx-tailwind-merge/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [color-contrast-wcag](https://shadcn-tokens-ui.surge.sh/.well-known/skills/color-contrast-wcag/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [bento-grid-tailwind](https://shadcn-tokens-ui.surge.sh/.well-known/skills/bento-grid-tailwind/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [css-variables-theming](https://shadcn-tokens-ui.surge.sh/.well-known/skills/css-variables-theming/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [command-k-menu](https://shadcn-tokens-ui.surge.sh/.well-known/skills/command-k-menu/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [focus-trap-keyboard](https://shadcn-tokens-ui.surge.sh/.well-known/skills/focus-trap-keyboard/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [figma-tokens-sync](https://shadcn-tokens-ui.surge.sh/.well-known/skills/figma-tokens-sync/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [design-tokens-w3c](https://shadcn-tokens-ui.surge.sh/.well-known/skills/design-tokens-w3c/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [file-upload-dropzone](https://shadcn-tokens-ui.surge.sh/.well-known/skills/file-upload-dropzone/SKILL.md) · shadcn-tokens-ui.surge.sh · I
- [glassmorphism-tailwind](https://shadcn-tokens-ui.surge.sh/.well-known/skills/glassmorphism-tailwind/SKILL.md) · shadcn-tokens-ui.surge.sh · I

### Unverified (1)

The publisher index and skill file returned HTTP 404. No judgement on its quality.

- [outclass-design](https://outclass.design/.well-known/skills/index.json) · outclass.design · DX
