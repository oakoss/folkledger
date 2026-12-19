# Protect family research across users, applications, and agents

- Status: Accepted
- Date: 2026-12-18
- Research: [Authorization and privacy](../research/0011-authorization-and-privacy.md)
- Related: [Provider rights](0002-provider-data.md) and
  [family collaboration](0007-family-collaboration.md)

## Context

An invitation can expose information about people who have never used
the application. One record may name several generations, each with
different permissions. A helper's display credit must never determine
what the helper can do.

## Decision

1. Authenticate the actual actor and preserve any represented identity separately.
2. Combine role presets, scoped grants, and contextual restrictions. Require a complete authorization path for each action.
3. Deny by default. Enforce applicable prohibitions across the UI, API, MCP, jobs, and exports.
4. Default to snapshot sharing. Require explicit authority for dynamic expansion and recheck current restrictions.
5. Keep research private. Exclude living people and anyone whose status is unknown or disputed from sharing and AI by default, including owner-initiated AI.
6. Evaluate privacy and usage rights for each input and derived output. Rebuild answers from independent permitted evidence when possible.
7. Authorize before discovery, traversal, aggregation, ranking, and retrieval.
8. Require installation opt-in for each external inference provider and explicit user authorization for the task and destination.
9. Give agents independently scoped, expiring, auditable authority while preserving human acceptance and publication decisions.
10. Revalidate at execution, before transmission, and at mutation. Invalidate dependent work when authority changes.
11. Support independent offline Docker research as a design goal. Respect online-only access and retention terms.
12. Explain decisions to authorized users and retain a minimal, protected authorization history.
13. Verify applicable OWASP ASVS 5.0.0 requirements through Level 3 across the [A11 phases](0011-phased-security.md). Track evidence and unresolved gaps at each phase.
14. Apply W3C Privacy Principles and NIST privacy risk management throughout the data lifecycle.
15. Default to private, invitation-only installations.
16. Prioritize phishing-resistant authentication and secure account recovery.
17. Require fresh authentication for consequential operations.
18. Encrypt sensitive storage, communications, media, and backups.
19. Investigate client-controlled encryption for highly sensitive information.
20. Support privacy classification at the individual information level.
21. Prevent unsolicited external network requests.
22. Protect against indirect disclosures, including hidden relationships inferred from derived results.
23. Preserve restrictions after death until explicitly reviewed.
24. Make AI disclosures inspectable and limited to the approved purpose.
25. Apply privacy rules to caches, notifications, logs, and exports.
26. Establish continuing security verification and incident response.
27. Design for independent security review and verifiable releases.

## Consequences

An owner may authorize a researcher to read a source while withholding
it from a model. A revoked grant must stop a queued transfer. Consent
procedures, encryption boundaries, recovery mechanisms, policy tooling,
and retention periods remain open. [A48](0048-product-defaults.md) requires an
authorized human to relax privacy after a status change. Set the roles
and review jurisdiction-specific obligations before sharing. The
verification target does not establish compliance.
