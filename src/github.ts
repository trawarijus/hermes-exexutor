import { Octokit } from '@octokit/rest';
import type { PRInfo, GitHubClient, CIStatus, CheckRun } from './types.js';

/**
 * Regex to parse a GitHub PR URL into owner, repo, and PR number.
 * Supports both https://github.com/owner/repo/pull/123 and
 * http://github.com/owner/repo/pull/123.
 */
const PR_URL_PARSE_REGEX =
  /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)$/;

/**
 * Parse a GitHub PR URL into its components.
 *
 * @param url - A GitHub PR URL (e.g. https://github.com/owner/repo/pull/123)
 * @returns owner, repo, and pr number
 * @throws TypeError if the URL format is invalid
 */
export function parsePRUrl(url: string): { owner: string; repo: string; number: number } {
  const match = url.match(PR_URL_PARSE_REGEX);
  if (!match) {
    throw new TypeError(
      `Invalid PR URL: "${url}". Expected format: https://github.com/owner/repo/pull/123`,
    );
  }
  return {
    owner: match[1],
    repo: match[2],
    number: Number.parseInt(match[3], 10),
  };
}

// Module-level Octokit instance singleton
let _client: Octokit | null = null;

/** Known valid token prefixes for validation */
const VALID_PREFIXES = ['ghp_', 'github_pat_', 'gho_', 'ghu_', 'ghr_', 'ghs_'];

/**
 * Roughly validate that a token looks like a GitHub token.
 */
function isValidToken(token: string): boolean {
  return VALID_PREFIXES.some((prefix) => token.startsWith(prefix)) || token.length >= 20;
}

/**
 * Create (or retrieve) the singleton Octokit instance.
 *
 * The token is resolved in this priority order:
 *   1. Explicit `token` parameter
 *   2. `GH_TOKEN` environment variable
 *   3. `GITHUB_TOKEN` environment variable (fallback)
 *
 * @param token - Optional explicit token to use
 * @returns An authenticated Octokit instance
 */
export function createGitHubClient(token?: string): GitHubClient {
  const resolvedToken = token || process.env.GH_TOKEN || process.env.GITHUB_TOKEN;

  if (!resolvedToken) {
    console.error(
      'Error: No GitHub token found. Set GH_TOKEN or GITHUB_TOKEN environment variable.',
    );
    throw new Error('GitHub token not found');
  }

  if (!isValidToken(resolvedToken)) {
    console.error('Error: GitHub token appears invalid. Expected token starting with ghp_ or github_pat_.');
    throw new Error('Invalid GitHub token format');
  }

  if (!_client) {
    _client = new Octokit({ auth: resolvedToken });
  }

  return {
    /**
     * Fetch detailed PR information from the GitHub API.
     *
     * @param url - Full GitHub PR URL
     * @returns A PRInfo object with title, body, author, files, commits, CI status
     * @throws RequestError (Octokit) for 401, 404, rate limiting
     */
    async getPRInfo(url: string): Promise<PRInfo> {
      if (!_client) {
        throw new Error('Octokit client not initialized');
      }

      const { owner, repo, number } = parsePRUrl(url);

      // Fetch PR details
      const prResponse = await _client.rest.pulls.get({
        owner,
        repo,
        pull_number: number,
      });

      const prData = prResponse.data;

      // Fetch list of files changed
      const filesResponse = await _client.rest.pulls.listFiles({
        owner,
        repo,
        pull_number: number,
      });
      const files = filesResponse.data.map((f) => f.filename);
      const totalDiffLines = filesResponse.data.reduce(
        (sum, f) => sum + (f.additions || 0) + (f.deletions || 0),
        0,
      );

      // Fetch list of commits
      const commitsResponse = await _client.rest.pulls.listCommits({
        owner,
        repo,
        pull_number: number,
      });
      const commitMessages = commitsResponse.data.map((c) => c.commit.message);

      // Fetch CI status (check runs / combined status)
      let ciStatus: CIStatus = { state: null, checks: [] };
      try {
        const combinedResponse = await _client.rest.repos.getCombinedStatusForRef({
          owner,
          repo,
          ref: prData.head.sha,
        });
        const state = combinedResponse.data.state as 'success' | 'failure' | 'pending';
        const statuses = combinedResponse.data.statuses as Array<{
          context: string;
          state: string;
        }> | undefined;
        ciStatus = {
          state,
          checks: (statuses || []).map((s) => ({
            name: s.context,
            status: s.state,
            conclusion: s.state === 'success' ? 'success' : s.state === 'failure' ? 'failure' : null,
          })),
        };
      } catch {
        // CI status may not be available; leave as default { state: null, checks: [] }
      }

      return {
        owner,
        repo,
        number,
        title: prData.title,
        body: prData.body,
        author: prData.user?.login ?? 'unknown',
        files,
        totalDiffLines,
        commitMessages,
        ciStatus,
      };
    },
  };
}

/**
 * Reset the internal Octokit singleton (used in tests).
 */
export function resetClient(): void {
  _client = null;
}
