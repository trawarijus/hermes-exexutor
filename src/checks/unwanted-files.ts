import { minimatch } from 'minimatch';
import type { CheckResult, Config, PRInfo } from '../types.js';

export const DEFAULT_UNWANTED_FILES = [
  '**/.DS_Store',
  '**/node_modules/**',
  '**/.env',
  '**/.env.*',
  '**/*.log',
  '**/dist/**',
];

/**
 * Check whether any files in the PR diff match unwanted file patterns.
 *
 * @returns PASS if no files match, FAIL with a list of matched files otherwise.
 */
export function checkUnwantedFiles(pr: PRInfo, config: Config): CheckResult {
  const patterns = config.unwantedFiles ?? DEFAULT_UNWANTED_FILES;

  if (patterns.length === 0) {
    return {
      name: 'Unwanted Files',
      status: 'pass',
      message: 'No unwanted file patterns configured',
    };
  }

  const matched: string[] = [];

  for (const file of pr.files) {
    for (const pattern of patterns) {
      if (minimatch(file, pattern, { dot: true })) {
        matched.push(file);
        break; // Each file only appears once in the list
      }
    }
  }

  if (matched.length === 0) {
    return {
      name: 'Unwanted Files',
      status: 'pass',
      message: 'No unwanted files detected',
    };
  }

  return {
    name: 'Unwanted Files',
    status: 'fail',
    message: `Unwanted files: ${matched.join(', ')}`,
  };
}
