import { describe, it, expect } from 'vitest';
import { checkCommitMessages } from '../../src/checks/commit-messages.js';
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

describe('checkCommitMessages', () => {
  it('AS-040: PASS when all commits are valid conventional commits', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: [
          'feat: add new feature',
          'fix: resolve login issue',
          'chore: update dependencies',
          'docs(api): update endpoint docs',
          'refactor(core): simplify logic',
        ],
      },
      config,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('All commits follow Conventional Commits');
  });

  it('AS-041: FAIL when a commit does not follow conventional format', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: [
          'feat: add new feature',
          'fixed a bug',
          'chore: update config',
        ],
      },
      config,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Invalid commits:');
    expect(result.message).toContain('fixed a bug');
  });

  it('AS-042: PASS when there are no commits (edge case)', () => {
    const result = checkCommitMessages(
      { ...basePR, commitMessages: [] },
      config,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('All commits follow Conventional Commits');
  });

  it('AS-043: PASS with custom commit types from config', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: [
          'breaking: drop node 16 support',
          'security: patch XSS vulnerability',
        ],
      },
      { commitTypes: ['breaking', 'security'] } as Config,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('All commits follow Conventional Commits');
  });

  it('FAIL with mix of valid and invalid commits', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: [
          'feat: new button',
          'this is not a conventional commit',
          'fix(core): corrected handler',
          'some random message',
        ],
      },
      config,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Invalid commits:');
    expect(result.message).toContain('this is not a conventional commit');
    expect(result.message).toContain('some random message');
    expect(result.message).not.toContain('feat: new button');
    expect(result.message).not.toContain('fix(core): corrected handler');
  });

  it('FAIL with empty commit message', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: ['feat: real work', ''],
      },
      config,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Invalid commits:');
    expect(result.message).toContain('');
  });

  it('FAIL when commit has type not in default types', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: ['customtype: something new'],
      },
      config,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Invalid commits:');
  });

  it('FAIL when commit lacks colon after type', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: ['feat add without colon'],
      },
      config,
    );
    expect(result.status).toBe('fail');
  });

  it('FAIL when commit has no description', () => {
    const result = checkCommitMessages(
      {
        ...basePR,
        commitMessages: ['feat:'],
      },
      config,
    );
    expect(result.status).toBe('fail');
  });
});
