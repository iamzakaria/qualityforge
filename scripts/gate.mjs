import { readFileSync } from 'node:fs';

const paths = process.argv.slice(2);
if (!paths.length) paths.push('test-results/playwright.json');
const maxFlaky = Number(process.env.MAX_FLAKY ?? '0');
if (!Number.isSafeInteger(maxFlaky) || maxFlaky < 0)
  throw new Error('MAX_FLAKY must be a nonnegative integer');

let total = 0;
let failed = 0;
let skipped = 0;
let flaky = 0;
let errors = 0;
function visit(suite) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      total++;
      if (test.status === 'flaky') {
        flaky++;
        console.error(`Flaky: ${test.projectName}: ${spec.title}`);
      } else if (test.status === 'skipped') skipped++;
      else if (test.status !== 'expected') failed++;
    }
  }
  for (const nested of suite.suites ?? []) visit(nested);
}
for (const path of paths) {
  const report = JSON.parse(readFileSync(path, 'utf8'));
  if (!Array.isArray(report.suites) || !Array.isArray(report.errors))
    throw new Error(`Invalid Playwright report: ${path}`);
  errors += report.errors.length;
  for (const suite of report.suites) visit(suite);
}
console.log(
  JSON.stringify({ total, failed, skipped, flaky, errors, maxFlaky }),
);
if (!total || failed || skipped || errors || flaky > maxFlaky)
  process.exitCode = 1;
