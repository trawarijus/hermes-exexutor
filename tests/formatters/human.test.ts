import { describe, it, expect } from 'vitest';
import { formatHuman } from '../../src/formatters/human.js';
import type { CheckResult } from '../../src/types.js';

describe('formatHuman', () => {
  it('displays pass check with ✅ icon', () => {
    const results: CheckResult[] = [
      { name: 'PR Title', status: 'pass', message: 'Title is okay' },
    ];
    const output = formatHuman(results);
    expect(output).toBe('✅ PR Title: Title is okay');
  });

  it('displays fail check with ❌ icon', () => {
    const results: CheckResult[] = [
      { name: 'PR Body', status: 'fail', message: 'PR has no description' },
    ];
    const output = formatHuman(results);
    expect(output).toBe('❌ PR Body: PR has no description');
  });

  it('displays warning check with ⚠️ icon', () => {
    const results: CheckResult[] = [
      { name: 'File Count', status: 'warning', message: 'Many files' },
    ];
    const output = formatHuman(results);
    expect(output).toBe('⚠️ File Count: Many files');
  });

  it('displays error check with ❌ icon', () => {
    const results: CheckResult[] = [
      { name: 'CI', status: 'error', message: 'CI not available' },
    ];
    const output = formatHuman(results);
    expect(output).toBe('❌ CI: CI not available');
  });

  it('returns "No checks performed" for empty array', () => {
    const output = formatHuman([]);
    expect(output).toBe('No checks performed');
  });

  it('formats mix of pass/fail/warning/error checks each on separate line', () => {
    const results: CheckResult[] = [
      { name: 'Title', status: 'pass', message: 'Short enough' },
      { name: 'Body', status: 'fail', message: 'Missing body' },
      { name: 'Files', status: 'warning', message: '30 files changed' },
      { name: 'CI', status: 'error', message: 'CI not available' },
    ];
    const output = formatHuman(results);
    expect(output).toBe(
      '✅ Title: Short enough\n❌ Body: Missing body\n⚠️ Files: 30 files changed\n❌ CI: CI not available',
    );
  });
});
