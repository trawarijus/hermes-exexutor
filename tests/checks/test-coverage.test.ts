import { describe, it, expect, vi, beforeEach } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { checkTestCoverage } from '../../src/checks/test-coverage.js';
import type { PRInfo, Config } from '../../src/types.js';

// Mock the fs module at module-level (hoisted by vitest)
vi.mock('node:fs', () => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn(),
}));

const basePR: PRInfo = {
  owner: 'test',
  repo: 'test',
  number: 1,
  title: 'Test PR',
  body: null,
  author: 'test',
  files: [],
  commitMessages: [],
  ciStatus: { state: null, checks: [] },
};

const defaultConfig: Config = {};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('checkTestCoverage', () => {
  it('AS-050: WARNING when no coverage data file exists', () => {
    vi.mocked(existsSync).mockReturnValue(false);

    const result = checkTestCoverage(basePR, defaultConfig);

    expect(result.status).toBe('warning');
    expect(result.message).toBe('No coverage data found');
  });

  it('AS-051: PASS when coverage meets or exceeds threshold', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue(
      JSON.stringify({ total: { coverage: 90.5 } }),
    );

    const result = checkTestCoverage(basePR, defaultConfig);

    expect(result.status).toBe('pass');
    expect(result.message).toContain('90.5%');
    expect(result.message).toContain('80%');
  });

  it('AS-052: FAIL when coverage is below threshold', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue(
      JSON.stringify({ total: { coverage: 45.0 } }),
    );

    const result = checkTestCoverage(basePR, defaultConfig);

    expect(result.status).toBe('fail');
    expect(result.message).toContain('45.0%');
    expect(result.message).toContain('threshold: 80%');
  });

  it('AS-053: PASS when coverage exactly matches threshold', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue(
      JSON.stringify({ total: { coverage: 80.0 } }),
    );

    const result = checkTestCoverage(basePR, defaultConfig);

    expect(result.status).toBe('pass');
    expect(result.message).toContain('80.0%');
    expect(result.message).toContain('80%');
  });

  it('AS-054: Uses custom coverage-threshold from config', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue(
      JSON.stringify({ total: { coverage: 85.0 } }),
    );

    const configWithThreshold: Config = { checks: { 'coverage-threshold': 90 } };
    const result = checkTestCoverage(basePR, configWithThreshold);

    expect(result.status).toBe('fail');
    expect(result.message).toContain('85.0%');
    expect(result.message).toContain('threshold: 90%');
  });

  it('WARNING when coverage summary JSON is malformed', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue('not valid json');

    const result = checkTestCoverage(basePR, defaultConfig);

    expect(result.status).toBe('warning');
    expect(result.message).toBe('Could not parse coverage data');
  });

  it('WARNING when coverage summary is missing total.coverage', () => {
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(readFileSync).mockReturnValue(
      JSON.stringify({ total: {} }),
    );

    const result = checkTestCoverage(basePR, defaultConfig);

    expect(result.status).toBe('warning');
    expect(result.message).toBe('No coverage percentage found in coverage data');
  });
});
