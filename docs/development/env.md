# Configuration and secrets

## Classify a setting before adding it

| Class | Example | Boundary |
| --- | --- | --- |
| Public display value | Public site label | Expose only intentionally public, validated fields. |
| Server configuration | Storage selection | Validate on the server and pass the resolved dependency to the service. |
| Secret | Authentication signing material | Obtain at runtime from the operator's secret source. Never include it in client output. |
| Host resource | D1 binding or local SQLite connection | Resolve in the host adapter and check the selected store before writing. |

These are categories, not environment variable names. The
[Reed decisions](../dependencies/README.md#accepted-decisions) defer Varlock.
Use server validation and a small public projection. Keep credentials
out of the repository, build cache, sample files, diagnostics and fixtures.

## Add a setting

1. Check whether the existing host adapter can supply the value. Avoid
   another setting when the application can derive it safely.
2. Identify the consumer, type, required phase and behavior when absent.
   Document a safe example and how each host supplies it.
3. Validate required settings at startup on both hosts, before serving
   requests. See [R56 item 10](../research/0056-developer-workflow.md#twelve-recommendations).
   Reject invalid values without echoing them. For a missing optional
   integration, explain its status and preserve the manual path.
4. Check local Workers bindings separately from Compose runtime settings.
   Both builds must succeed without live credentials. Use synthetic
   runtime values when exercising authentication.

## Detect leaks and unsafe defaults

Omit a required setting and expect an actionable startup or readiness
failure. Supply a unique fake secret and search generated assets, SSR
HTML, loader output, errors and logs. Deliberately leak the marker in
an isolated test to prove detection. Never use production values for
this test. See [S43.2](../specs/foundation.md#s43).
