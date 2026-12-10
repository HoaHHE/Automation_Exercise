#!/usr/bin/env node
/**
 * Builds the "Execution Report" for submission:
 *  1. Reads reports/raw/results.json (written by Playwright's JSON reporter).
 *  2. Writes reports/latest/execution-summary.md with a Pass/Fail/Time table per test.
 *  3. Copies the HTML report (playwright-report/) to reports/latest/html-report/
 *     so it can be committed to git (the original playwright-report folder is gitignored).
 *
 * Usage:  npm test && npm run report:publish
 * When run in GitHub Actions, the summary is also written to $GITHUB_STEP_SUMMARY.
 */
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rawFile = resolve(root, 'reports/raw/results.json');
const outDir = resolve(root, 'reports/latest');
const htmlSrc = resolve(root, 'playwright-report');
const htmlDest = resolve(outDir, 'html-report');

if (!existsSync(rawFile)) {
  console.error('reports/raw/results.json not found. Run "npm test" first.');
  process.exit(1);
}

const report = JSON.parse(readFileSync(rawFile, 'utf8'));

const STATUS_LABEL = {
  expected: 'PASS',
  unexpected: 'FAIL',
  flaky: 'FLAKY (passed on retry)',
  skipped: 'SKIPPED',
};

/** Recursively walks the suite tree and flattens it into a list of tests. */
function collect(suite, parents, rows) {
  const chain = suite.title && suite.title !== suite.file ? [...parents, suite.title] : parents;
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const results = test.results ?? [];
      const last = results[results.length - 1];
      rows.push({
        title: [...chain, spec.title].join(' › '),
        file: spec.file,
        project: test.projectName,
        status: test.status,
        durationMs: last?.duration ?? 0,
        retries: Math.max(0, results.length - 1),
      });
    }
  }
  for (const child of suite.suites ?? []) collect(child, chain, rows);
}

const rows = [];
for (const suite of report.suites ?? []) collect(suite, [], rows);

const count = (status) => rows.filter((r) => r.status === status).length;
const passed = count('expected');
const failed = count('unexpected');
const flaky = count('flaky');
const skipped = count('skipped');
const totalSeconds = ((report.stats?.duration ?? 0) / 1000).toFixed(1);
const fmt = (ms) => `${(ms / 1000).toFixed(1)}s`;

const lines = [
  '# Execution Summary',
  '',
  `- Generated: ${new Date().toISOString()}`,
  `- Base URL: ${report.config?.projects?.[0]?.use?.baseURL ?? process.env.BASE_URL ?? 'https://automationexercise.com'}`,
  `- Total: **${rows.length}** | Passed: **${passed}** | Failed: **${failed}** | Flaky: **${flaky}** | Skipped: **${skipped}**`,
  `- Wall-clock duration: **${totalSeconds}s**`,
  '',
  '| # | Test | Project | Result | Time | Retries |',
  '|---|------|---------|--------|------|---------|',
  ...rows.map(
    (r, i) =>
      `| ${i + 1} | ${r.title.replace(/\|/g, '\\|')} | ${r.project} | ${STATUS_LABEL[r.status] ?? r.status} | ${fmt(r.durationMs)} | ${r.retries} |`,
  ),
  '',
];
const markdown = lines.join('\n');

mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, 'execution-summary.md'), markdown);

if (existsSync(htmlSrc)) {
  rmSync(htmlDest, { recursive: true, force: true });
  cpSync(htmlSrc, htmlDest, { recursive: true });
  console.log(`HTML report copied to ${htmlDest}`);
} else {
  console.warn('playwright-report folder not found, skipping the HTML report copy.');
}

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
}

// This script only builds the report; whether the tests pass or fail is decided by `npm test`.
console.log(markdown);
