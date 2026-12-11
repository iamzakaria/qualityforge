# QualityForge

A TypeScript and Playwright quality engineering framework with a local catalog and inventory demo. The default suite covers desktop Chromium, Firefox and WebKit, a Pixel 7 emulation profile, REST contracts, session authentication, RBAC, accessibility and response headers.

## Run locally

Extract the source ZIP and open a terminal in the extracted `qualityforge` directory. Use Node.js 24 or newer with npm. The demo runs on loopback port 4173, which should be free when Playwright starts the server.

```sh
cd qualityforge
node --version
npm ci --ignore-scripts
npx playwright install --no-shell
npm test
npm run gate
npm run report
```

On a fresh supported Linux workstation, run `npx playwright install --with-deps --no-shell` instead to install the browser system dependencies. The default run covers UI, API, role policy, and accessibility. It starts and stops the local demo automatically. Database and visual checks are enabled separately below.

Run the same static checks as the CI workflow:

```sh
npm run lint
npm run format:check
npm run typecheck
npm run unit
npm run traceability
npm audit --audit-level=high
```

To explore the demo manually, run `npm run demo` and open <http://127.0.0.1:4173>. The demo users are `admin` and `viewer`, with local password `qualityforge-local` or the value of `DEMO_PASSWORD`. Stop the manual server before running Playwright, or use `BASE_URL=http://127.0.0.1:4173 npm test` to reuse it. A different application would need matching routes, selectors and test credentials.

Run `npm run test:integration` for the API contract and role-policy integration tests, or `npm test -- --grep @smoke` for smoke coverage. `npm run test:a11y` checks the catalog with axe. Pair those results with manual accessibility review. The mobile profile runs through browser emulation.

## Database and Docker

```sh
docker compose up -d --wait postgres mysql
. ./.env.example
npm run test:db
npm run gate
docker compose down --volumes
```

On hosts with standalone Compose use `docker-compose`. Both services initialize the same table, the fixtures clean up their rows, and `down --volumes` removes the demo databases. `docker compose run --rm --build database-tests` runs the database project inside the Compose network.

To run the default browser and API tests in Docker:

```sh
docker build -t qualityforge-browser .
docker run --rm --init --ipc=host qualityforge-browser
```

To run one CI shard locally and check its result, use `CI=1 npm test -- --shard=1/2 && npm run gate`. Repeat with `--shard=2/2`. Run the gate immediately after each shard because the next run overwrites the Playwright report.

## Visual and performance

Run `npm run test:visual -- --update-snapshots=none` to compare against the committed macOS Chromium baseline. Set `QF_SYSTEM_CHROME=1` to use installed Google Chrome for the Chromium, mobile and visual projects. To onboard another platform generate the baseline with `npm run test:visual -- --update-snapshots`, inspect the screenshot and commit it.

Install k6 and start the demo with `npm run demo` in the first terminal. In a second terminal, from the same project directory, run:

```sh
k6 run performance/smoke.js
QF_K6_PROFILE=endurance k6 run performance/smoke.js
```

The endurance profile runs five virtual users for ten minutes. The other optional profiles are `load`, `stress`, and `spike`. k6 exits nonzero on a threshold failure. Stop the demo with Ctrl+C when finished. The thresholds apply to this local demo workload.

## GitHub Actions

The [quality workflow](.github/workflows/quality.yml) runs the static checks, two browser shards, the macOS visual test, and both database integrations. Validate the workflow locally with `actionlint .github/workflows/quality.yml`. After the project is in a GitHub repository, open **Actions → Quality gates → Run workflow** to launch a manual run. Download each job’s reports from **Artifacts** on the completed run.

## Reports and release gate

`npm run report` opens the latest Playwright HTML report. JSON and JUnit go into `test-results/`. Allure records accumulate in `allure-results/`. Move that directory before a new run if you want the next Allure report to cover just that run. With Java installed, use `npm run allure` to generate the Allure HTML report. CI retains diagnostics from two browser shards, the visual suite, and the database suite. `npm run gate` defaults to zero tolerated flaky tests. Pass report file paths after `--` for saved or sharded reports.

For security review, export JSON from an independent, authorized passive ZAP review and run `node scripts/zap-report.mjs path/to/report.json`. The gate flags medium and high findings in the supplied data. The framework provides local header and authorization assertions and a report gate. Deployment promotion and scan execution are outside the pipeline.

See [architecture and contribution guidance](docs/architecture.md) and the [requirements manifest](docs/requirements.json).
