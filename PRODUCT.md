# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

The plan is one responsive TanStack Start application with React and
TypeScript. Start with oakoss/ui, with shadcn and React Aria as the
fallback. See the [design system decision](docs/adrs/0028-design-system.md).
The project is in research and architecture. No application exists yet.

## Users

Relatives may arrive with one photo, a correction or a question. Experienced
researchers compare sources, follow leads and revisit earlier conclusions.
Let both work in the same place without requiring an expertise setting.

## Product Purpose

Help families preserve what they know and investigate what they do not.
Success includes saving evidence while leaving a person unidentified.

## Positioning

Keep what a record says distinct from what a contributor believes and what
the family has concluded. Let people follow a claim back to its source,
see disagreements and change their minds without losing earlier work.

## Operating Context

People work across phones, tablets and desktops, sometimes offline or
with a relative looking over their shoulder. Preserve their place while
they inspect records. Explain who can see a contribution before sharing.

## Capabilities and Constraints

Design for private, self-hosted family use first. Core research must work
without AI, DNA or a provider account. Assistants can suggest changes.
People decide what to accept. Follow the [release scope](docs/adrs/0046-first-release.md).

## Brand Commitments

The [accepted workspace direction](docs/adrs/0028-design-system.md#everyday-workspace)
is “Quiet, modern research desk with subtle heritage details”.
Keep the question, the people being compared and the evidence in view.
Let original records carry the historical character. Reserve more
expressive treatments for family stories.

Use **Folkledger** with the [Heritage visual identity](docs/adrs/0028-design-system.md#folkledger-identity),
forest green (`#153E34`), custom serif lettering and the simplified oak
favicon. The full oak grows from an open book. Keep it secondary to the
people and evidence in the workspace.

## Evidence on Hand

Use the [fictional Bell case](docs/research/0079-user-journeys.md) for
design work. Its census and copied tree disagree. Neither identifies
which cousin lived at the address. Never invent a source or use real
family material to make a trial look complete.

## Product Principles

- Keep frequent actions close to the record and make their effects clear.
- Preserve uncertainty and the original wording of evidence.
- Preview consequential actions and support correction and recovery.
- Protect private details in every view, including previews and exports.

## Accessibility & Inclusion

Support keyboard and touch, screen readers, text enlargement, reduced
motion and non-color indicators. Begin with English. Allow for longer
translations, right-to-left scripts, different calendars and name forms.
