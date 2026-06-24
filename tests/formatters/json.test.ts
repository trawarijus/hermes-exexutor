import { describe, it, expect } from 'vitest';
import { formatJson } from '../../src/formatters/json.js';
import type { CheckResult } from '../../src/types.js';

describe('formatJson', () => {
  it('returns valid JSON string', () => {
    const results: CheckResult[] = [
      { name: 'Title', status: 'pass', message: 'Short enough' },
    ];
    const output = formatJson(results);
    const parsed = JSON.parse(output);
    expect(parsed).toBeDefined();
    expect(Array.isArray(parsed.checks)).toBe(true);
  });

  it('has correct top-level shape: checks, passed, totalChecks, passedChecks', () => {
    const results: CheckResult[] = [
      { name: 'Title', status: 'pass', message: 'Short enough' },
      { name: 'Body', status: 'fail', message: 'Missing body' },
    ];
    const output = formatJson(results);
    const parsed = JSON.parse(output);
    expect(parsed).toHaveProperty('checks');
    expect(parsed).toHaveProperty('passed');
    expect(parsed).toHaveProperty('totalChecks');
    expect(parsed).toHaveProperty('passedChecks');
  });

  it('reports passed = true when all checks pass', () => {
    const results: CheckResult[] = [
      { name: 'Title', status: 'pass', message: 'Good title' },
      { name: 'Body', status: 'pass', message: 'Has body' },
    ];
    const parsed = JSON.parse(formatJson(results));
    expect(parsed.passed).toBe(true);
    expect(parsed.totalChecks).toBe(2);
    expect(parsed.passedChecks).toBe(2);
  });

  it('reports passed = false when some checks fail', () => {
    const results: CheckResult[] = [
      { name: 'Title', status: 'pass', message: 'Good title' },
      { name: 'Body', status: 'fail', message: 'Missing body' },
    ];
    const parsed = JSON.parse(formatJson(results));
    expect(parsed.passed).toBe(false);
    expect(parsed.totalChecks).toBe(2);
    expect(parsed.passedChecks).toBe(1);
  });

  it('reports passed = false when all checks fail', () => {
    const results: CheckResult[] = [
      { name: 'Body', status: 'fail', message: 'Missing body' },
      { name: 'CI', status: 'error', message: 'Not available' },
    ];
    const parsed = JSON.parse(formatJson(results));
    expect(parsed.passed).toBe(false);
    expect(parsed.totalChecks).toBe(2);
    expect(parsed.passedChecks).toBe(0);
  });

  it('returns empty checks array for empty input', () => {
    const parsed = JSON.parse(formatJson([]));
    expect(parsed.checks).toEqual([]);
    expect(parsed.passed).toBe(true);
    expect(parsed.totalChecks).toBe(0);
    expect(parsed.passedChecks).toBe(0);
  });

  it('passes warnings as non-pass counts correctly', () => {
    const results: CheckResult[] = [
      { name: 'Title', status: 'pass', message: 'Good' },
      { name: 'Files', status: 'warning', message: 'Many files' },
    ];
    const parsed = JSON.parse(formatJson(results));
    expect(parsed.passed).toBe(false);
    expect(parsed.passedChecks).toBe(1);
    expect(parsed.totalChecks).toBe(2);
  });

  // -----------------------------------------------------------------------
  // AS-082: Each check result in JSON has name (string), status (string), message (string)
  // -----------------------------------------------------------------------
  it('AS-082: each check result has required fields name, status, message; details is optional', () => {
    const results: CheckResult[] = [
      { name: 'Title', status: 'pass', message: 'Good title' },
      { name: 'Body', status: 'fail', message: 'Missing body', details: 'Add a description' },
      { name: 'CI', status: 'error', message: 'CI unavailable' },
    ];
    const parsed = JSON.parse(formatJson(results));
    expect(Array.isArray(parsed.checks)).toBe(true);
    expect(parsed.checks).toHaveLength(3);

    for (const check of parsed.checks) {
      expect(typeof check.name).toBe('string');
      expect(typeof check.status).toBe('string');
      expect(typeof check.message).toBe('string');
    }

    // Verify details is optional: first and third items don't have it, second does
    expect(parsed.checks[0]).not.toHaveProperty('details');
    expect(parsed.checks[1]).toHaveProperty('details');
    expect(typeof parsed.checks[1].details).toBe('string');
    expect(parsed.checks[2]).not.toHaveProperty('details');
  });
});
