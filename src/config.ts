import { readFileSync, existsSync } from 'node:fs';
import { load as parseYaml } from 'js-yaml';
import type { Config } from './types.js';

const DEFAULT_CONFIG: Config = {
  checks: {
    strict: false,
    'max-diff-lines': 500,
  },
  unwantedFiles: [
    '**/.DS_Store',
    '**/node_modules/**',
    '**/.env',
    '**/.env.*',
    '**/*.log',
    '**/dist/**',
  ],
  commitTypes: ['feat', 'fix', 'chore', 'docs', 'style', 'refactor', 'perf', 'test', 'ci', 'build'],
  rules: [],
  waitForCi: false,
};

/**
 * Normalise kebab-case keys from the YAML file into camelCase Config fields
 * and flatten top-level check properties into `checks` if they aren't already nested.
 */
function normalise(raw: Record<string, unknown>): Partial<Config> {
  const cfg: Partial<Config> = {};

  // --- checks sub-object ---
  // Support both flat keys (strict, max-diff-lines, coverage-threshold) and nested `checks:`
  const checkKeys: Array<keyof NonNullable<Config['checks']>> = ['strict', 'max-diff-lines', 'coverage-threshold'];
  let hasCheckValues = false;
  const checkValues: Record<string, unknown> = {};

  for (const k of checkKeys) {
    if (k in raw) {
      checkValues[k] = raw[k];
      hasCheckValues = true;
    }
  }
  // Also read from an explicit `checks` block
  if (raw.checks && typeof raw.checks === 'object' && !Array.isArray(raw.checks)) {
    const c = raw.checks as Record<string, unknown>;
    for (const k of checkKeys) {
      if (k in c) {
        checkValues[k] = c[k];
        hasCheckValues = true;
      }
    }
  }
  if (hasCheckValues) {
    cfg.checks = {
      strict: checkValues.strict !== undefined ? Boolean(checkValues.strict) : undefined,
      'max-diff-lines': checkValues['max-diff-lines'] !== undefined ? Number(checkValues['max-diff-lines']) : undefined,
      'coverage-threshold': checkValues['coverage-threshold'] !== undefined ? Number(checkValues['coverage-threshold']) : undefined,
    };
  }

  // --- unwanted-files → unwantedFiles ---
  if ('unwanted-files' in raw && Array.isArray(raw['unwanted-files'])) {
    cfg.unwantedFiles = raw['unwanted-files'] as string[];
  }

  // --- commit-types → commitTypes ---
  if ('commit-types' in raw && Array.isArray(raw['commit-types'])) {
    cfg.commitTypes = raw['commit-types'] as string[];
  }

  // --- pr-template → prTemplate ---
  if ('pr-template' in raw && typeof raw['pr-template'] === 'string') {
    cfg.prTemplate = raw['pr-template'];
  }

  // --- rules ---
  if ('rules' in raw && Array.isArray(raw.rules)) {
    cfg.rules = raw.rules as Config['rules'];
  }

  // --- wait-for-ci → waitForCi ---
  if ('wait-for-ci' in raw) {
    cfg.waitForCi = Boolean(raw['wait-for-ci']);
  }

  return cfg;
}

/**
 * Load configuration from a `.prcheck.yml` file.
 *
 * @param path - Explicit path to the config file. Defaults to `.prcheck.yml` in CWD.
 * @returns A fully resolved `Config` object (defaults merged with file contents).
 *
 * Behaviour:
 * - File not found            → console.warn + return defaults
 * - Invalid YAML              → console.error + process.exit(1)
 * - Partial file              → deep-merge with defaults
 */
export function loadConfig(path?: string): Config {
  const configPath = path || '.prcheck.yml';

  if (!existsSync(configPath)) {
    console.warn(`Warning: No config file found at "${configPath}", using defaults`);
    return { ...DEFAULT_CONFIG };
  }

  let raw: string;
  try {
    raw = readFileSync(configPath, 'utf-8');
  } catch {
    console.warn(`Warning: Could not read config file at "${configPath}", using defaults`);
    return { ...DEFAULT_CONFIG };
  }

  let parsed: unknown;
  try {
    parsed = parseYaml(raw);
  } catch (err) {
    console.error(`Error: Invalid YAML in config file "${configPath}"`);
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }

  if (parsed === null || parsed === undefined || typeof parsed !== 'object' || Array.isArray(parsed)) {
    console.warn(`Warning: Config file "${configPath}" is empty or malformed, using defaults`);
    return { ...DEFAULT_CONFIG };
  }

  const overrides = normalise(parsed as Record<string, unknown>);

  return {
    ...DEFAULT_CONFIG,
    ...overrides,
    checks: {
      ...DEFAULT_CONFIG.checks,
      ...(overrides.checks || {}),
    },
  };
}
