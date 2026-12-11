# Architecture

The demo binds to loopback on port 4173. Playwright starts it before the suites and stops it afterward. Each browser/API test has an isolated context, including cookies. The demo has a fixed catalog and inventory and uses expiring, opaque in-memory sessions. Its test credentials are public and its HTTP listener is for local development.

Catalog page and service objects expose business actions. Playwright fixtures create these objects per test. Ajv validates the catalog response against the consumer schema. Provider/consumer version negotiation or a Pact broker requires a real deployment topology.

Database adapters share a repository contract and bind SQL values. The database integration suite uses isolated generated IDs and cleans up in a finally block. The demo's catalog is intentionally in memory, so these tests validate repository round trips independently of the HTTP contract.

Playwright emits HTML, JSON, JUnit and Allure results. The release gate consumes Playwright JSON and fails on empty runs, failures, skips, global errors or excess flakes. Each workflow shard has a distinct artifact. The requirements manifest and test tags are checked against Playwright discovery, including the opt-in projects.

## Contributing

Add a requirement ID to the manifest for new behavior and tag its tests. Keep fixtures independent and selectors accessible. Put production credentials in the target environment's secret store. Run formatting, static checks, the relevant projects and the quality gate before opening a pull request. Review screenshot diffs before updating baselines.
