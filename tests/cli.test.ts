import { describe, it, expect } from 'vitest';
import { execSync } from 'child_process';
import { buildChecks } from '../src/cli.js';
import type { PRInfo, Config } from '../src/types.js';

const CLI = 'tsx src/index.ts';
const WORKSPACE = process.cwd();

describe('CLI', () => {
  it('AS-001: CLI accepts a PR URL as the first positional argument', () => {
    const url = 'https://github.com/owner/repo/pull/123';
    const output = execSync(`${CLI} "${url}"`, { cwd: WORKSPACE }).toString();
    expect(output).toContain('Checking PR');
    expect(output).toContain(url);
  });

  it('AS-100: CLI supports --version flag', () => {
    const output = execSync(`${CLI} --version`, { cwd: WORKSPACE }).toString().trim();
    expect(output).toBe('0.1.0');
  });

  it('AS-101: CLI supports --help flag', () => {
    const output = execSync(`${CLI} --help`, { cwd: WORKSPACE }).toString();
    expect(output).toContain('Usage:');
    expect(output).toContain('pr-check');
    expect(output).toContain('<pr-url>');
  });

  it('AS-102: CLI exits with code 0 for --help and --version', () => {
    expect(() => execSync(`${CLI} --help`, { cwd: WORKSPACE, stdio: 'pipe' })).not.toThrow();
    expect(() => execSync(`${CLI} --version`, { cwd: WORKSPACE, stdio: 'pipe' })).not.toThrow();
  });

  describe('AS-015 / AS-091 / AS-093: Config file loader (F02)', () => {
    it('CLI accepts --config flag with a valid path and uses it', () => {
      const url = 'https://github.com/owner/repo/pull/123';
      const configPath = '.prcheck.yml.example';
      const output = execSync(`${CLI} --config "${configPath}" "${url}"`, {
        cwd: WORKSPACE,
      }).toString();
      expect(output).toContain('Checking PR');
      expect(output).toContain(url);
    });

    it('CLI warns when --config points to a missing file but still proceeds', () => {
      const url = 'https://github.com/owner/repo/pull/123';
      const output = execSync(`${CLI} --config "/nonexistent/prcheck.yml" "${url}" 2>&1`, {
        cwd: WORKSPACE,
      }).toString();
      expect(output).toContain('Warning');
      expect(output).toContain('using defaults');
    });
  });

  // -----------------------------------------------------------------------
  // AS-002 / AS-003: Exit code determination via buildChecks
  // -----------------------------------------------------------------------
  describe('AS-002/AS-003: Exit code from buildChecks results', () => {
    const basePRInfo: PRInfo = {
      owner: 'test',
      repo: 'test',
      number: 1,
      title: 'Short title',
      body: 'Description here',
      author: 'user',
      files: ['file1.ts'],
      commitMessages: ['feat: add feature'],
      ciStatus: { state: 'success', checks: [{ name: 'ci/test', status: 'success', conclusion: 'success' }] },
    };
    const config: Config = {};

    it('AS-002: all pass → exit 0 (no fail/error)', () => {
      const results = buildChecks(basePRInfo, config);
      const hasFailOrError = results.some(
        (r) => r.status === 'fail' || r.status === 'error',
      );
      expect(hasFailOrError).toBe(false);
    });

    it('AS-002: only warnings → exit 0 (no fail/error)', () => {
      const prInfo: PRInfo = {
        ...basePRInfo,
        title: 'A'.repeat(100),
        files: Array.from({ length: 30 }, (_, i) => `file${i}.ts`),
        commitMessages: ['feat: add a valid commit', 'fix: resolve another bug'],
        ciStatus: { state: 'pending', checks: [{ name: 'ci/test', status: 'pending', conclusion: null }] },
      };
      const results = buildChecks(prInfo, config);
      const hasFailOrError = results.some(
        (r) => r.status === 'fail' || r.status === 'error',
      );
      expect(hasFailOrError).toBe(false);
      // Confirm there are warnings but no fail/error
      expect(results.some((r) => r.status === 'warning')).toBe(true);
    });

    it('AS-003: any fail → exit 1', () => {
      const prInfo: PRInfo = {
        ...basePRInfo,
        ciStatus: { state: 'failure', checks: [{ name: 'ci/test', status: 'failure', conclusion: 'failure' }] },
      };
      const results = buildChecks(prInfo, config);
      const hasFailOrError = results.some(
        (r) => r.status === 'fail' || r.status === 'error',
      );
      expect(hasFailOrError).toBe(true);
    });

    it('AS-003: any error → exit 1', () => {
      const prInfo: PRInfo = {
        ...basePRInfo,
        ciStatus: { state: null, checks: [] },
      };
      const results = buildChecks(prInfo, config);
      const hasFailOrError = results.some(
        (r) => r.status === 'fail' || r.status === 'error',
      );
      expect(hasFailOrError).toBe(true);
    });
  });

  // -----------------------------------------------------------------------
  // AS-004: CLI --json flag produces valid JSON output
  // -----------------------------------------------------------------------
  describe('AS-004: JSON output structure', () => {
    it('AS-004: --json output has checks, passed, totalChecks, passedChecks', () => {
      const url = 'https://github.com/owner/repo/pull/123';
      const output = execSync(`GH_TOKEN=*** ${CLI} --config ".prcheck.yml.example" --json "${url}" 2>&1`, {
        cwd: WORKSPACE,
      }).toString();
      // Extract JSON from output (Octokit may log request info to stderr)
      const jsonStart = output.indexOf('{');
      const jsonStr = output.substring(jsonStart);
      const parsed = JSON.parse(jsonStr);
      expect(parsed).toHaveProperty('checks');
      expect(parsed).toHaveProperty('passed');
      expect(parsed).toHaveProperty('totalChecks');
      expect(parsed).toHaveProperty('passedChecks');
    });
  });
});
