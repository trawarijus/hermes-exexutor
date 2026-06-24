import { describe, it, expect } from 'vitest';
import { checkPRTemplate } from '../../src/checks/pr-template.js';
import type { PRInfo, Config } from '../../src/types.js';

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

describe('checkPRTemplate', () => {
  it('AS-014: PASS with info when no template is configured', () => {
    const config: Config = {};
    const result = checkPRTemplate(basePR, config);
    expect(result.status).toBe('pass');
    expect(result.message).toContain('No PR template configured');
  });

  it('PASS when body matches the configured template regex', () => {
    const config: Config = { prTemplate: '^## Description' };
    const result = checkPRTemplate(
      { ...basePR, body: '## Description\n\nThis is my change.' },
      config,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toContain('matches');
  });

  it('AS-015: FAIL when body does not match the configured template regex', () => {
    const config: Config = { prTemplate: '^## Description' };
    const result = checkPRTemplate(
      { ...basePR, body: 'Just a random description without template' },
      config,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('does not match');
  });

  it('WARNING when template regex is invalid', () => {
    const config: Config = { prTemplate: '[invalid' };
    const result = checkPRTemplate(basePR, config);
    expect(result.status).toBe('warning');
    expect(result.message).toContain('Invalid');
  });

  it('FAIL when template is configured but body is null', () => {
    const config: Config = { prTemplate: '^## Description' };
    const result = checkPRTemplate({ ...basePR, body: null }, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('does not match');
  });
});
