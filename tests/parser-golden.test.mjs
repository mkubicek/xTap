/**
 * Golden-file parser test — runs extractTweets against every fixture scenario
 * and compares output to expected.jsonl with field-level diff reporting.
 *
 * Also guards the fixture set itself: every endpoint the parser names must have
 * a pack, and every pack must meet the contract the E2E harness relies on.
 *
 * Run with: node --test tests/parser-golden.test.mjs
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractTweets, INSTRUCTION_PATHS, SUPPORTED_ENDPOINTS } from '../lib/tweet-parser.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SANITIZED_DIR = join(__dirname, 'fixtures', 'sanitized');

// Discover all scenario directories with a manifest.json (same rule as the E2E
// harness). An unparseable manifest throws rather than dropping its scenario.
const scenarios = readdirSync(SANITIZED_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(SANITIZED_DIR, d.name, 'manifest.json')))
  .map(d => {
    const dir = join(SANITIZED_DIR, d.name);
    const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
    return { name: d.name, dir, manifest };
  });

if (scenarios.length === 0) {
  throw new Error('No fixture scenarios found in ' + SANITIZED_DIR);
}

function loadFixture({ dir, manifest }) {
  return JSON.parse(readFileSync(join(dir, manifest.files.fixture), 'utf8'));
}

function loadExpected({ dir, manifest }) {
  const text = readFileSync(join(dir, manifest.files.expected), 'utf8').trim();
  return text ? text.split('\n').map(l => JSON.parse(l)) : [];
}

// ---------------------------------------------------------------------------
// Field-level diff utility
// ---------------------------------------------------------------------------

function fieldDiffs(expected, actual, prefix = '') {
  const diffs = [];
  const allKeys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
  for (const key of allKeys) {
    const path = prefix ? `${prefix}.${key}` : key;
    const e = expected[key];
    const a = actual[key];
    if (e === a) continue;
    if (e && a && typeof e === 'object' && typeof a === 'object' && !Array.isArray(e) && !Array.isArray(a)) {
      diffs.push(...fieldDiffs(e, a, path));
    } else if (JSON.stringify(e) !== JSON.stringify(a)) {
      diffs.push({ path, expected: e, actual: a });
    }
    if (diffs.length >= 5) break; // cap to keep output readable
  }
  return diffs;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('named endpoint coverage', () => {
  for (const endpoint of SUPPORTED_ENDPOINTS) {
    it(`${endpoint} has a fixture pack`, () => {
      assert.ok(scenarios.some(s => s.manifest.endpoint === endpoint),
        `lib/tweet-parser.js names "${endpoint}" but no pack in tests/fixtures/sanitized/ uses it. ` +
        'Add one — see tests/fixtures/FIXTURES.md.');
    });
  }
});

describe('fixture pack contract', () => {
  for (const scenario of scenarios) {
    const { name, manifest } = scenario;
    it(name, () => {
      assert.equal(manifest.scenario, name, 'manifest.scenario must match the directory name');
      assert.ok(manifest.remap_stats || manifest.provenance === 'synthetic',
        'manifest must carry remap_stats (sanitize.mjs) or "provenance": "synthetic" (hand-authored)');
      // The E2E harness waits for, and slices by, tweet_count.
      assert.equal(manifest.tweet_count, loadExpected(scenario).length,
        'manifest.tweet_count must equal the number of expected.jsonl rows');

      // extractTweets falls back to a recursive search when a named path
      // breaks, so matching golden output alone does not prove the path works.
      const path = INSTRUCTION_PATHS[manifest.endpoint];
      if (path) {
        const instructions = path.reduce((node, key) => node?.[key], loadFixture(scenario));
        assert.ok(Array.isArray(instructions),
          `no instructions array at the parser's ${manifest.endpoint} path: ${path.join('.')}`);
      }
    });
  }

  it('tweet IDs are unique within and across packs', () => {
    // All E2E scenarios share one service worker and daemon, which drop any ID
    // they have already seen.
    const owner = new Map();
    for (const scenario of scenarios) {
      for (const { id } of loadExpected(scenario)) {
        assert.ok(!owner.has(id), `tweet ${id} in ${scenario.name} already used by ${owner.get(id)}`);
        owner.set(id, scenario.name);
      }
    }
  });
});

describe('parser golden scenarios', () => {
  for (const scenario of scenarios) {
    const { name, manifest } = scenario;
    it(name, () => {
      const fixture = loadFixture(scenario);
      const expected = loadExpected(scenario);

      const actual = extractTweets(manifest.endpoint, fixture);
      // source_endpoint is set by the caller (service worker), not by extractTweets
      for (const t of actual) t.source_endpoint = manifest.endpoint;

      // Strip captured_at (time-dependent) and sort by id for stable comparison
      const strip = tweets => tweets
        .map(t => { const { captured_at, ...rest } = t; return rest; })
        .sort((a, b) => a.id.localeCompare(b.id));

      const exp = strip(expected);
      const act = strip(actual);

      // Count check
      assert.equal(act.length, exp.length,
        `Tweet count mismatch: expected ${exp.length}, got ${act.length}`);

      // Per-tweet field-level comparison
      for (let i = 0; i < exp.length; i++) {
        const diffs = fieldDiffs(exp[i], act[i]);
        if (diffs.length > 0) {
          const detail = diffs.map(d =>
            `  ${d.path}\n    expected: ${JSON.stringify(d.expected)}\n    actual:   ${JSON.stringify(d.actual)}`
          ).join('\n');
          assert.fail(`${name} | tweet ${exp[i].id}\n${detail}`);
        }
      }
    });
  }
});
