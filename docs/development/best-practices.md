# Development practices

## Put each decision in one place

For the correction from “Mary Reed” to “M. Reed”, follow the responsibilities
in [A39](../adrs/0039-developer-workflow.md#five-clarifications) and
[A45](../adrs/0045-application-services.md#service-classification).

| Location | What belongs here | Example review question |
| --- | --- | --- |
| `apps/web` | Routes, components and thin server function adapters | Can the researcher inspect the scan and the exact diff before acting? |
| `packages/contracts` | Portable ArkType schemas for each operation and its permitted results | Can a caller inject an actor, approval or extra private field? |
| `packages/core` | Pure rules for readings, identity and dependent evidence | Which arguments need review when the reading changes? |
| `packages/server` | Current permissions, transaction scope, file access and host adapters | Is the researcher still authorized for this version of the scan? |
| `packages/database` (before GEN-11) | Drivers, schema, migrations and persistence | Which constraints preserve the revision? |

Keep related behavior together by feature. Create a matching feature in
another package only when it owns some of that behavior. Import through
public exports and reject cycles. Keep database clients, environment
access and request state out of portable code. Check the
[dependency boundaries](../research/0056-developer-workflow.md#dependency-boundaries)
before moving a helper shared by two features.

## Protect the meaning of a record

- **Retain the original.** Keep the exact wording, script, source version
  and locator. Store a search spelling, translation or interpretation
  separately so a later correction can be explained.
- **Preserve precision.** Keep 1904 as a year with its recorded calendar.
  Sorting must never turn it into a January birthday. Use server time for
  the audit event and regional preferences for display.
- **Track support.** A directory and an index derived from it can have
  two citations and one origin. If the link disappears, independence
  becomes unknown. An unavailable register leaves a search gap.
- **Separate decisions.** Correcting a name does not identify a person.
  Accepting an occupation does not establish ownership. Require an
  explicit decision before issuing an edition.

See [historical observations](../specs/genealogy.md#s04) and
[research questions](../specs/research.md#s01).

## Change the workspace deliberately

Keep the baseline build usable without Docker, private Oakoss packages,
external credentials or a paid service. Exercise Compose separately.
Use the [Reed pins](../dependencies/README.md#reed-versions-and-ownership)
when each package first needs a dependency. Review the manifest,
lockfile and resolved versions together. Check duplicate runtimes across
the workspace. Keep server configuration validated at startup on both hosts.

Change the input to a generator and inspect the regenerated diff. Web
owns routes and messages, database owns schema generation and contracts
owns published schemas. Verify the consuming package. A type check inside
the producer alone can miss a broken export.

Use strict TypeScript. Run Oxlint first and reserve ESLint for documented
gaps. Use Oxfmt for formatting and the shared Markdown rules for prose.
Keep examples executable when an implementation exists and label design
examples that still need a trial.
