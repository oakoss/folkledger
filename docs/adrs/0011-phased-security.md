# Phase security verification as deployment exposure grows

- Status: Accepted
- Date: 2026-12-18
- Related: [Authorization and privacy](0008-authorization-and-privacy.md),
  [recovery](0009-recovery-and-succession.md), and
  [security research](../research/0011-authorization-and-privacy.md)

## Context

The first shared deployment serves a family by invitation after the
[personal alpha checks](0046-first-release.md#three-release-milestones). Future installations
may accept public registration or publish selected research. The
[OWASP ASVS guidance](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x03-What-is-the-ASVS.md)
supports choosing verification levels according to exposure and risk.

## Decision

Keep the accepted privacy and recovery commitments. Phase implementation
and verification by the capabilities exposed. A protection required by a
feature must be verified before enabling it, even on a private installation.

| Milestone | Verification objective |
| --- | --- |
| Development | Establish secure defaults, automated checks, and a baseline of applicable ASVS Level 1 controls using synthetic data. |
| Personal deployment | Verify applicable controls through Level 2 and selected Level 3 safeguards for sensitive data, authentication, authorization, and recovery. Verify passkeys with user verification, MFA and independent recovery before protected use. Test encrypted backup restoration. |
| Private family deployment | Repeat sign-in and recovery checks before invitations. Add evidence of isolation across accounts and trees, scoped sharing, delegation, revocation, and resource limits. Test both authorized and denied access. |
| First stable release | Verify the private-family controls from clean Workers and Compose installations. As independent operators, check private first-run defaults and owner enrollment, verify update integrity and reject a tampered update on each host. |
| Before public registration or public research sharing | Review all applicable requirements through Level 3 and obtain independent security assessment. Review abuse controls, cost limits, incident response, moderation, and applicable privacy obligations for exposed features. |

Track versioned ASVS requirements, evidence, gaps, and justified exclusions
per deployment. These milestones are targets, not compliance claims.

Distinguish reachability, registration, and publication. Protect any
internet-facing endpoint from its first deployment, including an invitation
login. Opening registration never publishes existing research. Require
explicit authorization for each publication. Allow registration to close
without locking out existing users.

Use the [threat and control checks](../verification/README.md#threats-to-verify) to plan negative tests for each host.

## Consequences

- Build ownership, server-side authorization, isolation, privacy checks,
  and resource accounting into shared services from the beginning.
- Keep private, invitation-only defaults. No public service is required.
  A public source repository does not grant access to any installation.
- Introduce controls for additional exposure before enabling it. Defer
  public onboarding and moderation while the relevant features are absent.
- Evaluate client-controlled encryption and advanced recovery separately.
  Do not promise protection from the server operator without verifying it.
