# Code standards

## Name the intent

Use terms from the [operation contracts](../specs/reed.md#operation-contracts).
Prefer a verb and a specific object such as `proposeCorrection` or
`reviewCorrection`. A generic `save` obscures whether a caller can change
the accepted reading. These examples illustrate intent without fixing an API.

## TypeScript and imports

- Use strict TypeScript with `noImplicitOverride`, `noUncheckedIndexedAccess`
  and `exactOptionalPropertyTypes`. Mark overrides with `override`. Handle
  missing lookups explicitly. Keep an omitted change distinct from a
  deliberate clear.
- Treat external input as unknown until [validated](arktype.md). Narrow
  typed outcomes before showing success. Avoid casts that hide an
  unhandled outcome or missing permission.
- Use package-local `#/` aliases within their owning package. Cross feature
  and package boundaries through public exports. Use type-only imports
  for types and check the actual browser graph for runtime leaks.
- Give browser, Worker and Node entry points separate environment types.
  Never fix a portable type error by making a host global available everywhere.

## React and shared state

Derive visible state from its [owner](routing.md#decide-what-survives-navigation).
Keep transient choices near the component. Use a scoped store when several
controls coordinate a transition. Avoid copying loader data into component
state unless the researcher is deliberately starting a distinct draft.

## Review conventions

Keep comments beside the invariant they explain. Put decision history in
the ADR or commit. Change generator inputs, rerun generation and review
the resulting output. Keep unrelated formatting out of behavioral changes.
Use the [repository checks](../../AGENTS.md#repository-checks) and
[workspace conventions](../research/0056-developer-workflow.md#twelve-recommendations).
