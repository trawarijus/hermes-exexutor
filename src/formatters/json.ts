import type { CheckResult } from '../types.js';

export interface JsonOutput {
  checks: CheckResult[];
  passed: boolean;
  totalChecks: number;
  passedChecks: number;
}

export function formatJson(results: CheckResult[]): string {
  const passedChecks = results.filter((r) => r.status === 'pass').length;

  const output: JsonOutput = {
    checks: results,
    passed: results.every((r) => r.status === 'pass'),
    totalChecks: results.length,
    passedChecks,
  };

  return JSON.stringify(output, null, 2);
}
