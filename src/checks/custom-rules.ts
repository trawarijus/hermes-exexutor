import type { CheckResult, Config, ConfigRule, PRInfo } from '../types.js';

/**
 * Get a (possibly nested) value from an object using a dot-separated path.
 * e.g.  getField({ ciStatus: { state: 'success' } }, 'ciStatus.state') → 'success'
 */
function getField(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/**
 * Parse a rule.check expression of the form "field operator value".
 *
 * Supported operators: ==, !=, contains, !contains
 *
 * The value is everything after the operator (trimmed), so values with spaces
 * are handled correctly (e.g. "title == Fix the build").
 */
function parseExpression(expr: string): { field: string; operator: string; value: string } | null {
  const re = /^(\S+)\s+(==|!=|contains|!contains)\s+(.+)$/;
  const m = expr.match(re);
  if (!m) return null;
  return { field: m[1], operator: m[2], value: m[3].trim() };
}

/**
 * Convert the raw string value from the expression to the most appropriate JS type.
 */
function coerceValue(raw: string): string | number {
  const num = Number(raw);
  if (!Number.isNaN(num) && raw.trim() !== '') return num;
  return raw;
}

/**
 * Evaluate a single rule condition against the PR.
 *
 * Returns true if the condition is satisfied, false otherwise.
 */
function evaluateRule(pr: PRInfo, rule: ConfigRule): boolean {
  const parsed = parseExpression(rule.check);
  if (!parsed) return false;

  const { field, operator, value } = parsed;
  const actual = getField(pr as unknown as Record<string, unknown>, field);
  const expected = coerceValue(value);

  switch (operator) {
    case '==':
      return actual == expected;
    case '!=':
      return actual != expected;
    case 'contains': {
      if (typeof actual === 'string') {
        return actual.toLowerCase().includes(String(expected).toLowerCase());
      }
      if (Array.isArray(actual)) {
        return actual.some((item) => String(item).toLowerCase() === String(expected).toLowerCase());
      }
      return false;
    }
    case '!contains': {
      if (typeof actual === 'string') {
        return !actual.toLowerCase().includes(String(expected).toLowerCase());
      }
      if (Array.isArray(actual)) {
        return !actual.some((item) => String(item).toLowerCase() === String(expected).toLowerCase());
      }
      return true;
    }
    default:
      return false;
  }
}

/**
 * Determine the result status from a rule's severity.
 *
 * Severity 'warning' maps to status 'warning'.
 * Severity 'fail', 'error', or undefined maps to status 'fail'.
 */
function severityToStatus(severity: ConfigRule['severity']): 'fail' | 'warning' {
  if (severity === 'warning') return 'warning';
  return 'fail';
}

/**
 * Check custom rules defined in the config against the PR.
 */
export function checkCustomRules(pr: PRInfo, config: Config): CheckResult {
  const rules = config.rules;

  if (!rules || rules.length === 0) {
    return { name: 'Custom Rules', status: 'pass', message: 'No custom rules configured' };
  }

  // Collect rule-related results
  const failures: { name: string; status: 'fail' | 'warning'; message: string }[] = [];

  for (const rule of rules) {
    const satisfied = evaluateRule(pr, rule);

    if (satisfied) {
      // Condition met → PASS (no need to collect)
      continue;
    }

    // Condition not met → FAIL or WARNING depending on severity
    const status = severityToStatus(rule.severity);
    const desc = rule.description ? ` (${rule.description})` : '';
    failures.push({
      name: rule.name,
      status,
      message: `Rule "${rule.name}" not satisfied: ${rule.check}${desc}`,
    });
  }

  if (failures.length === 0) {
    return { name: 'Custom Rules', status: 'pass', message: 'All custom rules passed' };
  }

  // Pick the worst status: 'fail' > 'warning'
  const hasFail = failures.some((f) => f.status === 'fail');
  const overallStatus = hasFail ? 'fail' : 'warning';
  const messages = failures.map((f) => f.message).join('; ');

  return {
    name: 'Custom Rules',
    status: overallStatus,
    message: messages,
  };
}
