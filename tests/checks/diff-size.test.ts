import { describe, it, expect } from 'vitest';
import { checkDiffSize } from '../../src/checks/diff-size.js';
import type { PRInfo, Config } from '../../src/types.js';

const basePR: PRInfo = {
  owner: 'test',
  repo: 'test',
  number: 1,
  title: 'Test PR',
  body: null,
  author: 'test',
  files: [],
  totalDiffLines: undefined,
  commitMessages: [],
  ciStatus: { state: null, checks: [] },
};

const defaultConfig: Config = {};

describe('checkDiffSize', () => {
  it('AS-060: PASS when total diff lines is within limit', () => {
    const result = checkDiffSize(
      { ...basePR, totalDiffLines: 200 },
      defaultConfig,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toContain('200 lines');
    expect(result.message).toContain('limit: 500');
  });

  it('AS-061: FAIL when total diff lines exceeds maxDiffLines', () => {
    const result = checkDiffSize(
      { ...basePR, totalDiffLines: 600 },
      defaultConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('600 lines');
    expect(result.message).toContain('max: 500');
  });

  it('AS-062: WARNING when no diff size data available', () => {
    const result = checkDiffSize(
      { ...basePR, totalDiffLines: undefined },
      defaultConfig,
    );
    expect(result.status).toBe('warning');
    expect(result.message).toBe('No diff size data available');
  });

  it('PASS when total diff lines equals the limit exactly', () => {
    const result = checkDiffSize(
      { ...basePR, totalDiffLines: 500 },
      defaultConfig,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toContain('500 lines');
  });

  it('FAIL with custom maxDiffLines from config', () => {
    const configWithLimit: Config = {
      checks: { 'max-diff-lines': 100 },
    };
    const result = checkDiffSize(
      { ...basePR, totalDiffLines: 150 },
      configWithLimit,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('150 lines');
    expect(result.message).toContain('max: 100');
  });

  it('PASS with custom maxDiffLines from config when within limit', () => {
    const configWithLimit: Config = {
      checks: { 'max-diff-lines': 100 },
    };
    const result = checkDiffSize(
      { ...basePR, totalDiffLines: 50 },
      configWithLimit,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toContain('50 lines');
    expect(result.message).toContain('limit: 100');
  });

  it('WARNING when totalDiffLines is null', () => {
    const result = checkDiffSize(
      { ...basePR, totalDiffLines: undefined },
      defaultConfig,
    );
    expect(result.status).toBe('warning');
  });
});
