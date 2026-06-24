import { describe, it, expect } from 'vitest';
import { checkPRDescription } from '../../src/checks/pr-description.js';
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

const config: Config = {};

describe('checkPRDescription', () => {
  it('AS-010: FAIL when body is null', () => {
    const result = checkPRDescription({ ...basePR, body: null }, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('No description provided');
  });

  it('AS-011: FAIL when body is empty string', () => {
    const result = checkPRDescription({ ...basePR, body: '' }, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('too short');
  });

  it('AS-012: FAIL when body is shorter than 10 characters', () => {
    const result = checkPRDescription({ ...basePR, body: 'short' }, config);
    expect(result.status).toBe('fail');
    expect(result.message).toContain('too short');
    expect(result.message).toContain('5');
  });

  it('AS-013: PASS when body is exactly 10 characters', () => {
    const result = checkPRDescription({ ...basePR, body: '1234567890' }, config);
    expect(result.status).toBe('pass');
    expect(result.message).toContain('10 characters');
  });

  it('PASS when body is longer than 10 characters', () => {
    const result = checkPRDescription(
      { ...basePR, body: 'This is a valid PR description with enough detail' },
      config,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toContain('characters');
  });
});
