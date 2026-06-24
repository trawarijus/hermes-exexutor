import type { CheckResult } from '../types.js';

const STATUS_ICONS: Record<CheckResult['status'], string> = {
  pass: '✅',
  fail: '❌',
  warning: '⚠️',
  error: '❌',
};

export function formatHuman(results: CheckResult[]): string {
  if (results.length === 0) {
    return 'No checks performed';
  }

  const lines = results.map((check) => {
    const icon = STATUS_ICONS[check.status];
    return `${icon} ${check.name}: ${check.message}`;
  });

  return lines.join('\n');
}
