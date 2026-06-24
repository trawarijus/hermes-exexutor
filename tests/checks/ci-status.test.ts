import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { checkCI } from '../../src/checks/ci-status.js';
import type { PRInfo, Config, CIStatus } from '../../src/types.js';

const basePR: PRInfo = {
  owner: 'test',
  repo: 'test',
  number: 1,
  title: 'Test PR',
  body: 'Description',
  author: 'test',
  files: [],
  commitMessages: [],
  ciStatus: { state: null, checks: [] } as CIStatus,
};

const config: Config = { waitForCi: false };

function successCI(): CIStatus {
  return { state: 'success' as const, checks: [{ name: 'ci/test', status: 'success', conclusion: 'success' }] };
}

function failureCI(): CIStatus {
  return { state: 'failure' as const, checks: [{ name: 'ci/test', status: 'failure', conclusion: 'failure' }] };
}

function pendingCI(): CIStatus {
  return { state: 'pending' as const, checks: [{ name: 'ci/test', status: 'pending', conclusion: null }] };
}

describe('checkCI (F06)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // -----------------------------------------------------------------------
  // AS-020: No CI available → WARNING
  // -----------------------------------------------------------------------
  it('AS-020: WARNING when CI is not configured (state === null)', async () => {
    const pr: PRInfo = { ...basePR, ciStatus: { state: null, checks: [] } as CIStatus };
    const result = await checkCI(pr, config);
    expect(result.status).toBe('warning');
    expect(result.message).toContain('No CI results available');
  });

  // -----------------------------------------------------------------------
  // AS-021: CI pending without --wait → WARNING
  // -----------------------------------------------------------------------
  it('AS-021: WARNING when CI is pending and waitForCi is false', async () => {
    const pr: PRInfo = { ...basePR, ciStatus: pendingCI() };
    const result = await checkCI(pr, { waitForCi: false });
    expect(result.status).toBe('warning');
    expect(result.message).toContain('CI still pending');
  });

  // -----------------------------------------------------------------------
  // AS-022: CI pending with --wait → poll, success
  // -----------------------------------------------------------------------
  it('AS-022: PASS when CI was pending but becomes success after polling (--wait)', async () => {
    let calls = 0;
    const refreshCI = (): Promise<CIStatus> => {
      calls++;
      return Promise.resolve(calls >= 2 ? successCI() : pendingCI());
    };

    const pr: PRInfo = { ...basePR, ciStatus: pendingCI() };

    // Start checkCI — it awaits sleep(2000), then refreshCI (still pending), then sleep(2000), then refreshCI (success)
    const promise = checkCI(pr, { waitForCi: true }, refreshCI);

    // Advance past first poll interval + resolve microtasks
    await vi.advanceTimersByTimeAsync(2000);

    // Advance past second poll interval + resolve microtasks
    await vi.advanceTimersByTimeAsync(2000);

    const result = await promise;
    expect(result.status).toBe('pass');
    expect(result.message).toContain('passed');
    expect(calls).toBeGreaterThanOrEqual(2);
  });

  // -----------------------------------------------------------------------
  // AS-022: CI pending with --wait → poll, failure
  // -----------------------------------------------------------------------
  it('AS-022: FAIL when CI was pending but becomes failure after polling (--wait)', async () => {
    let calls = 0;
    const refreshCI = (): Promise<CIStatus> => {
      calls++;
      return Promise.resolve(calls >= 2 ? failureCI() : pendingCI());
    };

    const pr: PRInfo = { ...basePR, ciStatus: pendingCI() };
    const promise = checkCI(pr, { waitForCi: true }, refreshCI);

    await vi.advanceTimersByTimeAsync(2000);
    await vi.advanceTimersByTimeAsync(2000);

    const result = await promise;
    expect(result.status).toBe('fail');
    expect(result.message).toContain('failed');
    expect(calls).toBeGreaterThanOrEqual(2);
  });

  // -----------------------------------------------------------------------
  // AS-022: CI pending with --wait → timeout after 30s
  // -----------------------------------------------------------------------
  it('AS-022: WARNING when CI stays pending after polling timeout (--wait)', async () => {
    const refreshCI = (): Promise<CIStatus> => Promise.resolve(pendingCI());

    const pr: PRInfo = { ...basePR, ciStatus: pendingCI() };
    const promise = checkCI(pr, { waitForCi: true }, refreshCI);

    // Advance past all 15 poll intervals (30s total)
    await vi.advanceTimersByTimeAsync(30000);

    const result = await promise;
    expect(result.status).toBe('warning');
    expect(result.message).toContain('timed out');
  });

  // -----------------------------------------------------------------------
  // AS-023: All CI checks success → PASS
  // -----------------------------------------------------------------------
  it('AS-023: PASS when all CI checks have state success', async () => {
    const pr: PRInfo = {
      ...basePR,
      ciStatus: {
        state: 'success',
        checks: [
          { name: 'ci/test-1', status: 'success', conclusion: 'success' },
          { name: 'ci/test-2', status: 'success', conclusion: 'success' },
        ],
      } as CIStatus,
    };
    const result = await checkCI(pr, config);
    expect(result.status).toBe('pass');
    expect(result.message).toContain('passed');
    expect(result.message).toContain('2');
  });

  // -----------------------------------------------------------------------
  // AS-023: Any CI check failure → FAIL
  // -----------------------------------------------------------------------
  it('AS-023: FAIL when any CI check has state failure', async () => {
    const pr: PRInfo = {
      ...basePR,
      ciStatus: {
        state: 'failure',
        checks: [
          { name: 'ci/test-1', status: 'success', conclusion: 'success' },
          { name: 'ci/test-2', status: 'failure', conclusion: 'failure' },
        ],
      } as CIStatus,
    };
    const result = await checkCI(pr, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('failed');
    expect(result.message).toContain('ci/test-2');
  });

  // -----------------------------------------------------------------------
  // CI pending without refreshCI → WARNING even with waitForCi=true
  // -----------------------------------------------------------------------
  it('WARNING when CI pending with waitForCi=true but no refreshCI provided', async () => {
    const pr: PRInfo = { ...basePR, ciStatus: pendingCI() };
    const result = await checkCI(pr, { waitForCi: true });
    expect(result.status).toBe('warning');
    expect(result.message).toContain('CI still pending');
  });
});
