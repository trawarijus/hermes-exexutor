import { describe, it, expect, vi, afterEach } from 'vitest';
import { writeFileSync, unlinkSync } from 'node:fs';
import { loadConfig } from '../src/config.js';

describe('loadConfig (F02)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('AS-015: loadConfig() with existing .prcheck.yml.example returns valid config', () => {
    const config = loadConfig('.prcheck.yml.example');
    expect(config).toBeDefined();
    expect(typeof config).toBe('object');
    // Should have default fields merged
    expect(config.checks).toBeDefined();
    expect(config.unwantedFiles).toBeDefined();
    expect(config.commitTypes).toBeDefined();
    expect(config.rules).toBeDefined();
    expect(config.waitForCi).toBe(false);
    // Example file has rules
    expect(config.rules).toHaveLength(1);
  });

  it('AS-091: loadConfig("/nonexistent") returns defaults with warning', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const config = loadConfig('/nonexistent/prcheck.yml');
    expect(config).toBeDefined();
    expect(config.checks).toBeDefined();
    expect(config.checks!.strict).toBe(false);
    expect(config.checks!['max-diff-lines']).toBe(500);
    expect(config.unwantedFiles).toBeDefined();
    expect(config.commitTypes).toBeDefined();
    expect(config.rules).toEqual([]);
    expect(config.waitForCi).toBe(false);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('AS-093: loadConfig() without path and no .prcheck.yml returns defaults', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // loadConfig() defaults to '.prcheck.yml' which doesn't exist in workspace
    const config = loadConfig();
    expect(config).toBeDefined();
    expect(config.checks!.strict).toBe(false);
    expect(config.checks!['max-diff-lines']).toBe(500);
    expect(config.rules).toEqual([]);
    expect(config.waitForCi).toBe(false);
    expect(warnSpy).toHaveBeenCalled();
  });

  it('loadConfig with .prcheck.yml.example parses check values correctly', () => {
    const config = loadConfig('.prcheck.yml.example');
    expect(config.checks!.strict).toBe(false);
    expect(config.checks!['max-diff-lines']).toBe(500);
    expect(config.checks!['coverage-threshold']).toBe(80);
    expect(config.unwantedFiles).toContain('**/.DS_Store');
    expect(config.unwantedFiles).toContain('**/.env');
    expect(config.commitTypes).toContain('feat');
    expect(config.commitTypes).toContain('fix');
    expect(config.prTemplate).toBeDefined();
    expect(config.rules![0].name).toBe('no-direct-main-pushes');
    expect(config.waitForCi).toBe(false);
  });

  it('loadConfig with invalid YAML exits with code 1', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('process.exit(1)');
    });
    const tmpPath = '/tmp/test-invalid-prcheck.yml';
    writeFileSync(tmpPath, '{ invalid: yaml: [unclosed', 'utf-8');
    expect(() => loadConfig(tmpPath)).toThrow('process.exit(1)');
    expect(exitSpy).toHaveBeenCalledWith(1);
    unlinkSync(tmpPath);
  });
});
