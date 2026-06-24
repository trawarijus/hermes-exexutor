import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CheckResult, Config, PRInfo } from '../types.js';

const DEFAULT_COVERAGE_THRESHOLD = 80;

/**
 * Check test coverage by reading coverage/coverage-summary.json.
 *
 * - If the file doesn't exist → WARNING "No coverage data found"
 * - If the file exists, compare total.coverage (%) against config.coverageThreshold
 *   - >= threshold → PASS
 *   - < threshold → FAIL
 *
 * @returns CheckResult with pass/fail/warning status.
 */
export function checkTestCoverage(_pr: PRInfo, config: Config): CheckResult {
  const threshold = config.checks?.['coverage-threshold'] ?? DEFAULT_COVERAGE_THRESHOLD;
  const coveragePath = join(process.cwd(), 'coverage', 'coverage-summary.json');

  if (!existsSync(coveragePath)) {
    return {
      name: 'Test Coverage',
      status: 'warning',
      message: 'No coverage data found',
    };
  }

  let data: { total?: { coverage?: number } };
  try {
    const raw = readFileSync(coveragePath, 'utf-8');
    data = JSON.parse(raw);
  } catch {
    return {
      name: 'Test Coverage',
      status: 'warning',
      message: 'Could not parse coverage data',
    };
  }

  const coverage = data.total?.coverage;

  if (coverage === undefined || coverage === null) {
    return {
      name: 'Test Coverage',
      status: 'warning',
      message: 'No coverage percentage found in coverage data',
    };
  }

  if (coverage < threshold) {
    return {
      name: 'Test Coverage',
      status: 'fail',
      message: `Coverage too low: ${coverage.toFixed(1)}% (threshold: ${threshold}%)`,
    };
  }

  return {
    name: 'Test Coverage',
    status: 'pass',
    message: `Coverage: ${coverage.toFixed(1)}% (threshold: ${threshold}%)`,
  };
}
