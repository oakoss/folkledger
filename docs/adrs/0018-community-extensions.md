# Extend source support without tying family research to plugins

- Status: Accepted
- Date: 2026-12-18
- Research: [Community extensions](../research/0021-community-extensions.md)
- Related: [Licensing](../research/0012-licensing-and-costs.md), [authorization](0008-authorization-and-privacy.md), [portability](0010-portability-and-preservation.md) and [acquisition](0017-archival-discovery.md)

## Context

A historian should be able to contribute a parish catalog without writing
code. A family should be able to remove a broken connector and still read
its permitted evidence. Neither case should require an Oakoss service.

## Decision

1. Share versioned capabilities across built-ins, extensions, UI, MCP and workers. Keep the application in charge of authorization, requests, storage and review. Deny direct database access and arbitrary tool registration.
2. Support constrained declarative mappings for read-only acquisition. Validate structure and meaning. Bound destinations, outbound fields, pagination, transformations and responses. Exclude scripts and arbitrary expressions.
3. Provide documented developer interfaces, offline examples, synthetic fixtures and validation of compatibility, permissions and record interpretation.
4. Support data-only catalogs and capability-based playbooks. Preserve provenance, conflicting descriptions and verified local corrections. Imports grant no permission to execute, spend, schedule or disclose.
5. Isolate executable processing from the application. Evaluate WebAssembly and separately authorized workers before enabling code. Deny ambient authority and enforce resource limits.
6. Verify package integrity and publisher identity separately from safety and mapping review. Separate installation, user credentials and project grants. Review new authority, destinations and publisher changes before activation.
7. Support offline local installation and optional independent registries and mirrors. Pin artifacts, reject identity/version collisions and pause unverifiable updates. Require no central account or telemetry.
8. Keep browser capture user-initiated and scoped to the selected material. Preview destination and disclosure. Exclude session secrets and enforce source terms across transports.
9. Version packages, public interfaces, common records and mappings independently. Verify runtime compatibility, preview migrations and pin or pause in-flight work.
10. Document maintainers, attribution, support and separate licensing boundaries for core, specifications, SDK, connectors, datasets, content and independent services. Leave license selection and paid extension policy open.

## Ten safeguards

1. Release extensions independently. Stage updates, allow pinning and safe rollback, and preview affected projects and permissions. Never silently reinterpret old imports.
2. Isolate failures and distinguish downtime, rate limits, expired credentials, incompatible versions, changed mappings and abandonment. Preserve startup and manual work with extensions disabled.
3. On removal, stop work, revoke grants, clear temporary material and reject late writes. Preserve permitted evidence, citations and history in application-readable form. Honor deletion requirements.
4. Use a versioned interchange format for scoped IDs, records, representations, locators, observations, roles, uncertainty, provenance and rights. Preserve permitted unmapped data or disclose omissions.
5. Report supported, locally applied and unsupported filters per provider. Require authorization before broadening a search. Keep incomplete results separate from no matches.
6. Scope credentials to their owners and authorized operations. Avoid dependency cycles, implicit installs, runtime downloads and install scripts. Request capabilities independently of vendors.
7. Enable accessible editing and export without a developer account. Review security, privacy, compatibility, data fidelity, genealogical interpretation, accessibility and maintenance separately.
8. Preserve original languages, scripts, calendars, place structures and regional conventions. Migrate inventories and safe settings without credentials. Flag unsupported features and required reauthorization.
9. Publish portable specifications and fixtures. Support independent maintenance, forks and succession. Preserve issuer identity across renames. Review ownership transfers and replacements without inheriting grants.
10. Give companions scoped, revocable API or MCP access. Introduce capabilities in phases, starting with common interfaces and data packages. Evaluate distribution, browser integration and executable support separately.

## Clarifications

- Treat data, mappings and executable output as untrusted. Keep conflicting
  package assertions with their sources. Never let a package weaken policy.
- Use stable publisher-scoped IDs. Trace imports to package, mapping,
  source revision, permitted original values and relevant nonsecret settings.
  Show downstream impact before reassessing corrected interpretations.
- Inherit CPU, memory, storage, network, concurrency, scheduling and spending
  limits. Support family-private packages. Require explicit publication and
  check exports for private records, history, identifiers and secrets.
- Apply normal validation and human authorization to AI-generated packages
  and repairs. Keep diagnostics private until reviewed and explicitly sent.
  Record reviewer, date, scope and version. Recheck trust after material change.
- Prefer constrained accessible templates and application components for
  presentation. Do not grant unrestricted scripts or styles access to the UI.

## Consequences

Test installation, denied access, mapping changes, conflicting catalogs,
publisher replacement, outages, offline reading, removal and migration.
No marketplace, executable runtime, schema technology or release date
is selected. Licensing decisions remain separate.
