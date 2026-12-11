import { execFileSync, spawnSync } from 'node:child_process';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let directory: string;
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'qualityforge-gates-'));
});
afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

function input(name: string, document: unknown) {
  const path = join(directory, name);
  writeFileSync(path, JSON.stringify(document));
  return path;
}

test('release gate enforces flaky-test budget', () => {
  const report = input('playwright.json', {
    errors: [],
    suites: [
      {
        specs: [
          {
            title: 'example',
            tests: [{ projectName: 'api', status: 'flaky' }],
          },
        ],
      },
    ],
  });
  expect(
    spawnSync(process.execPath, ['scripts/gate.mjs', report], {
      env: { ...process.env, MAX_FLAKY: '0' },
    }).status,
  ).toBe(1);
  const output = execFileSync(process.execPath, ['scripts/gate.mjs', report], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, MAX_FLAKY: '1' },
  });
  expect(JSON.parse(output)).toMatchObject({ total: 1, flaky: 1 });
});

test('passive ZAP report gate blocks medium findings', () => {
  const report = input('zap.json', {
    site: [{ alerts: [{ riskcode: '2', name: 'sample finding' }] }],
  });
  const run = spawnSync(process.execPath, ['scripts/zap-report.mjs', report], {
    encoding: 'utf8',
  });
  expect(run.status).toBe(1);
  expect(JSON.parse(run.stdout)).toEqual({ sites: 1, blocked: 1 });
});

test('passive ZAP report gate accepts low findings', () => {
  const report = input('zap.json', { site: [{ alerts: [{ riskcode: '1' }] }] });
  const run = spawnSync(process.execPath, ['scripts/zap-report.mjs', report], {
    encoding: 'utf8',
  });
  expect(run.status).toBe(0);
  expect(JSON.parse(run.stdout)).toEqual({ sites: 1, blocked: 0 });
});
