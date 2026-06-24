import type { CheckResult, Config, PRInfo } from '../types.js';

const DEFAULT_COMMIT_TYPES = [
  'feat', 'fix', 'chore', 'docs', 'style',
  'refactor', 'perf', 'test', 'ci', 'build',
];

/**
 * Check that every commit message in the PR follows Conventional Commits format.
 *
 * Valid format: `type(scope?): description` where `type` ∈ config.commitTypes.
 *
 * @returns PASS if all commits are valid, FAIL listing invalid ones, PASS if no commits.
 */
export function checkCommitMessages(pr: PRInfo, config: Config): CheckResult {
  const commitTypes = config.commitTypes ?? DEFAULT_COMMIT_TYPES;
  const typesPattern = commitTypes.join('|');
  const regex = new RegExp(`^(${typesPattern})(\\(.+\\))?: .+$`);

  const invalid = pr.commitMessages.filter((msg) => !regex.test(msg));

  if (invalid.length === 0) {
    return {
      name: 'Commit Message Convention',
      status: 'pass',
      message: 'All commits follow Conventional Commits',
    };
  }

  return {
    name: 'Commit Message Convention',
    status: 'fail',
    message: `Invalid commits: ${invalid.join(', ')}`,
  };
}
