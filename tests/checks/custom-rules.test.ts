import { describe, it, expect } from 'vitest';
import { checkCustomRules } from '../../src/checks/custom-rules.js';
import type { PRInfo, Config } from '../../src/types.js';

const basePR: PRInfo = {
  owner: 'test',
  repo: 'test',
  number: 1,
  title: 'feat: add new feature',
  body: 'This is a PR description',
  author: 'devuser',
  files: ['src/index.ts', 'README.md'],
  totalDiffLines: 200,
  commitMessages: ['feat: first commit', 'fix: second commit'],
  ciStatus: { state: 'success', checks: [] },
};

const emptyConfig: Config = { rules: [] };
const noRulesConfig: Config = {};

describe('checkCustomRules', () => {
  // AS-070: No custom rules
  it('AS-070: PASS when no custom rules are configured', () => {
    const result = checkCustomRules(basePR, emptyConfig);
    expect(result.status).toBe('pass');
    expect(result.message).toBe('No custom rules configured');
  });

  it('PASS when rules config is undefined', () => {
    const result = checkCustomRules(basePR, noRulesConfig);
    expect(result.status).toBe('pass');
    expect(result.message).toBe('No custom rules configured');
  });

  // === == operator ===
  it('AS-071: PASS when a rule condition is satisfied (==)', () => {
    const config: Config = {
      rules: [
        { name: 'Author check', check: 'author == devuser', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
    expect(result.message).toBe('All custom rules passed');
  });

  it('FAIL when a rule condition is not satisfied (==)', () => {
    const config: Config = {
      rules: [
        { name: 'Author check', check: 'author == wronguser', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Author check');
    expect(result.message).toContain('author == wronguser');
  });

  // === != operator ===
  it('PASS when a rule condition is satisfied (!=)', () => {
    const config: Config = {
      rules: [
        { name: 'Not main branch', check: 'author != admin', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
  });

  it('FAIL when != condition is not satisfied', () => {
    const config: Config = {
      rules: [
        { name: 'Not devuser', check: 'author != devuser', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Not devuser');
  });

  // === contains operator (string) ===
  it('AS-072: PASS when a rule with contains is satisfied (string)', () => {
    const config: Config = {
      rules: [
        { name: 'Title has feat', check: 'title contains feat', severity: 'warning' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
    expect(result.message).toBe('All custom rules passed');
  });

  it('FAIL when contains condition is not satisfied (string)', () => {
    const config: Config = {
      rules: [
        { name: 'Title has hotfix', check: 'title contains hotfix', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Title has hotfix');
  });

  // === !contains operator (string) ===
  it('PASS when !contains condition is satisfied (string)', () => {
    const config: Config = {
      rules: [
        { name: 'No WIP', check: 'title !contains WIP', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
  });

  it('FAIL when !contains condition is not satisfied', () => {
    const config: Config = {
      rules: [
        { name: 'No feat', check: 'title !contains feat', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('No feat');
  });

  // === contains operator (array) ===
  it('PASS when contains condition is satisfied on an array field', () => {
    const config: Config = {
      rules: [
        { name: 'Has index.ts', check: 'files contains src/index.ts', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
  });

  it('FAIL when contains condition is not satisfied on an array field', () => {
    const config: Config = {
      rules: [
        { name: 'Has package.json', check: 'files contains package.json', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Has package.json');
  });

  // === severity: warning ===
  it('Returns WARNING instead of FAIL when severity is warning', () => {
    const config: Config = {
      rules: [
        { name: 'Check author', check: 'author == nobody', severity: 'warning' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('warning');
    expect(result.message).toContain('Check author');
  });

  // === severity: fail (explicit) ===
  it('Returns FAIL when severity is fail and condition not met', () => {
    const config: Config = {
      rules: [
        { name: 'Check author', check: 'author == nobody', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
  });

  // === severity: undefined defaults to fail ===
  it('Defaults to FAIL when severity is undefined', () => {
    const config: Config = {
      rules: [
        { name: 'Check author', check: 'author == nobody' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
  });

  // === multiple rules: all pass ===
  it('PASS when multiple rules all pass', () => {
    const config: Config = {
      rules: [
        { name: 'Author', check: 'author == devuser', severity: 'fail' },
        { name: 'Title', check: 'title contains feat', severity: 'warning' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
  });

  // === multiple rules: some fail ===
  it('FAIL when at least one fail-severity rule fails', () => {
    const config: Config = {
      rules: [
        { name: 'Author', check: 'author == devuser', severity: 'fail' },
        { name: 'Bad rule', check: 'title contains nothing', severity: 'fail' },
        { name: 'Warn rule', check: 'author == unknown', severity: 'warning' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Bad rule');
    expect(result.message).toContain('Warn rule');
  });

  // === multiple rules: only warnings ===
  it('WARNING when only warning-severity rules fail', () => {
    const config: Config = {
      rules: [
        { name: 'Warn1', check: 'author == nobody', severity: 'warning' },
        { name: 'Warn2', check: 'title contains foo', severity: 'warning' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('warning');
    expect(result.message).toContain('Warn1');
    expect(result.message).toContain('Warn2');
  });

  // === nested field access (dot notation) ===
  it('Supports nested field access with dot notation', () => {
    const config: Config = {
      rules: [
        { name: 'CI success', check: 'ciStatus.state == success', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
  });

  it('FAIL on nested field mismatch', () => {
    const config: Config = {
      rules: [
        { name: 'CI pending', check: 'ciStatus.state == pending', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('CI pending');
  });

  // === numeric comparison ===
  it('Supports numeric value comparison', () => {
    const config: Config = {
      rules: [
        { name: 'Diff limit', check: 'totalDiffLines == 200', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
  });

  it('FAIL on numeric value mismatch', () => {
    const config: Config = {
      rules: [
        { name: 'Diff limit', check: 'totalDiffLines == 100', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
  });

  // === case-insensitive contains ===
  it('String contains is case-insensitive', () => {
    const config: Config = {
      rules: [
        { name: 'Case test', check: 'title contains FEAT', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('pass');
  });

  // === unknown field ===
  it('Handles unknown fields gracefully', () => {
    const config: Config = {
      rules: [
        { name: 'Unknown', check: 'branch == main', severity: 'fail' },
      ],
    };
    const result = checkCustomRules(basePR, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Unknown');
  });
});
