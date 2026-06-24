import { describe, it, expect } from 'vitest';
import { checkUnwantedFiles, DEFAULT_UNWANTED_FILES } from '../../src/checks/unwanted-files.js';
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

const defaultConfig: Config = {
  unwantedFiles: DEFAULT_UNWANTED_FILES,
};

describe('checkUnwantedFiles', () => {
  it('AS-030: PASS when no files match unwanted patterns', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['src/index.ts', 'README.md', 'package.json'] },
      defaultConfig,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('No unwanted files detected');
  });

  it('AS-031: FAIL when a file matches .env pattern', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['src/index.ts', '.env', 'README.md'] },
      defaultConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('Unwanted files:');
    expect(result.message).toContain('.env');
  });

  it('AS-032: FAIL when a file matches .log pattern', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['debug.log', 'src/app.ts'] },
      defaultConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('debug.log');
  });

  it('AS-033: PASS when files array is empty', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: [] },
      defaultConfig,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('No unwanted files detected');
  });

  it('AS-034: Lists all matched unwanted files when multiple match', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['.env', 'debug.log', 'src/index.ts', '.DS_Store'] },
      defaultConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('.env');
    expect(result.message).toContain('debug.log');
    expect(result.message).toContain('.DS_Store');
  });

  it('AS-035: Uses custom patterns from config', () => {
    const customConfig: Config = {
      unwantedFiles: ['**/*.tmp', '**/*.bak'],
    };
    const result = checkUnwantedFiles(
      { ...basePR, files: ['file.tmp', 'src/app.ts', 'backup.bak'] },
      customConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('file.tmp');
    expect(result.message).toContain('backup.bak');
  });

  it('PASS when files exist but none match custom patterns', () => {
    const customConfig: Config = {
      unwantedFiles: ['**/*.tmp', '**/*.bak'],
    };
    const result = checkUnwantedFiles(
      { ...basePR, files: ['src/index.ts', 'README.md'] },
      customConfig,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('No unwanted files detected');
  });

  it('PASS with informative message when no patterns configured', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['.env', 'debug.log'] },
      { unwantedFiles: [] },
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('No unwanted file patterns configured');
  });

  it('Matches nested paths like node_modules', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['src/components/node_modules/package/index.js'] },
      defaultConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('node_modules/package/index.js');
  });

  it('Matches .env.* files', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['.env.local', '.env.production', 'src/index.ts'] },
      defaultConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('.env.local');
    expect(result.message).toContain('.env.production');
  });

  it('Matches dist directory files', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['dist/bundle.js', 'dist/index.html'] },
      defaultConfig,
    );
    expect(result.status).toBe('fail');
    expect(result.message).toContain('dist/bundle.js');
    expect(result.message).toContain('dist/index.html');
  });

  it('Does not match .environment as .env', () => {
    const result = checkUnwantedFiles(
      { ...basePR, files: ['.environment', '.envfile'] },
      defaultConfig,
    );
    expect(result.status).toBe('pass');
    expect(result.message).toBe('No unwanted files detected');
  });
});
