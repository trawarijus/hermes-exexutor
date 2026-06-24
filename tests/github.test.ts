import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import type { PRInfo } from '../src/types.js';

// ---------------------------------------------------------------------------
// Shared mock state — mutable var that the hoisted vi.mock factory reads
// ---------------------------------------------------------------------------
let mockOctokitInstance: unknown;
let newOctokitCallCount = 0;

vi.mock('@octokit/rest', () => ({
  Octokit: vi.fn(function () {
    newOctokitCallCount++;
    return mockOctokitInstance;
  }),
}));

// A valid-looking dummy token that passes isValidToken (starts with ghp_)
const DUMMY_TOKEN = 'ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';

// ---------------------------------------------------------------------------
// Helpers — mock Octokit rest helpers
// ---------------------------------------------------------------------------

/** Build a mock Octokit rest object that returns success data. */
function mockSuccessRest(ciState?: string | null) {
  const statusesForState = (state: string | null) => {
    if (state === 'success') {
      return [{ context: 'ci/test', state: 'success' }];
    }
    if (state === 'failure') {
      return [{ context: 'ci/test', state: 'failure' }];
    }
    if (state === 'pending') {
      return [{ context: 'ci/test', state: 'pending' }];
    }
    return [];
  };

  return {
    rest: {
      pulls: {
        get: vi.fn().mockResolvedValue({
          data: {
            title: 'Add awesome feature',
            body: 'This PR adds an awesome feature.',
            user: { login: 'testuser' },
            head: { sha: 'abc123' },
          },
        }),
        listFiles: vi.fn().mockResolvedValue({
          data: [{ filename: 'src/index.ts' }, { filename: 'README.md' }],
        }),
        listCommits: vi.fn().mockResolvedValue({
          data: [
            { commit: { message: 'feat: add awesome feature' } },
            { commit: { message: 'chore: update README' } },
          ],
        }),
      },
      repos: {
        getCombinedStatusForRef:
          ciState !== undefined && ciState !== null
            ? vi.fn().mockResolvedValue({ data: { state: ciState, statuses: statusesForState(ciState) } })
            : vi.fn().mockRejectedValue(new Error('No CI status')),
      },
    },
  };
}

/** Build a mock Octokit rest object where pulls.get rejects. */
function mockErrorRest(status: number, message: string) {
  return {
    rest: {
      pulls: {
        get: vi.fn().mockRejectedValue(
          Object.assign(new Error(message), { status }),
        ),
        listFiles: vi.fn(),
        listCommits: vi.fn(),
      },
      repos: {
        getCombinedStatusForRef: vi.fn().mockRejectedValue(new Error('no ci')),
      },
    },
  };
}

// ---------------------------------------------------------------------------
// parsePRUrl — pure function, no mock dependency
// ---------------------------------------------------------------------------
describe('parsePRUrl', () => {
  let parsePRUrl: typeof import('../src/github.js').parsePRUrl;

  beforeEach(async () => {
    const mod = await import('../src/github.js');
    parsePRUrl = mod.parsePRUrl;
  });

  it('AS-005 (part): parses a standard GitHub PR URL', () => {
    const result = parsePRUrl('https://github.com/owner/repo/pull/42');
    expect(result).toEqual({ owner: 'owner', repo: 'repo', number: 42 });
  });

  it('parses URL with a different owner and repo name', () => {
    const result = parsePRUrl('https://github.com/facebook/react/pull/12345');
    expect(result).toEqual({ owner: 'facebook', repo: 'react', number: 12345 });
  });

  it('parses URL with repo containing dots and dashes', () => {
    const result = parsePRUrl('https://github.com/my-org/my.repo/pull/7');
    expect(result).toEqual({ owner: 'my-org', repo: 'my.repo', number: 7 });
  });

  it('throws TypeError for non-GitHub URLs', () => {
    expect(() => parsePRUrl('https://gitlab.com/owner/repo/pull/1')).toThrow(TypeError);
  });

  it('throws TypeError for invalid formats', () => {
    expect(() => parsePRUrl('not-a-url')).toThrow(TypeError);
    expect(() => parsePRUrl('https://github.com/owner/repo/issues/1')).toThrow(TypeError);
  });
});

// ---------------------------------------------------------------------------
// createGitHubClient / getPRInfo
// ---------------------------------------------------------------------------
describe('createGitHubClient / getPRInfo', () => {
  let githubModule: typeof import('../src/github.js');

  beforeEach(async () => {
    vi.unstubAllEnvs();
    delete process.env.GH_TOKEN;
    delete process.env.GITHUB_TOKEN;
    newOctokitCallCount = 0;
    mockOctokitInstance = undefined;

    githubModule = await import('../src/github.js');
    githubModule.resetClient();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    delete process.env.GH_TOKEN;
    delete process.env.GITHUB_TOKEN;
  });

  // -----------------------------------------------------------------------
  // AS-005: createGitHubClient resolves token from GH_TOKEN env var
  // -----------------------------------------------------------------------
  it('AS-005: reads token from GH_TOKEN env var', () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockSuccessRest();
    expect(() => githubModule.createGitHubClient()).not.toThrow();
    expect(newOctokitCallCount).toBe(1);
  });

  // -----------------------------------------------------------------------
  // AS-006: createGitHubClient falls back to GITHUB_TOKEN
  // -----------------------------------------------------------------------
  it('AS-006: falls back to GITHUB_TOKEN when GH_TOKEN is not set', () => {
    process.env.GITHUB_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockSuccessRest();
    expect(() => githubModule.createGitHubClient()).not.toThrow();
    expect(newOctokitCallCount).toBe(1);
  });

  // -----------------------------------------------------------------------
  // AS-007: getPRInfo returns correct PRInfo shape
  // -----------------------------------------------------------------------
  it('AS-007: getPRInfo returns PRInfo with all fields', async () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockSuccessRest('success');

    githubModule = await import('../src/github.js');
    const client = githubModule.createGitHubClient();
    const prInfo = await client.getPRInfo('https://github.com/owner/repo/pull/42');

    const expected: PRInfo = {
      owner: 'owner',
      repo: 'repo',
      number: 42,
      title: 'Add awesome feature',
      body: 'This PR adds an awesome feature.',
      author: 'testuser',
      files: ['src/index.ts', 'README.md'],
      totalDiffLines: 0,
      commitMessages: ['feat: add awesome feature', 'chore: update README'],
      ciStatus: { state: 'success', checks: [{ name: 'ci/test', status: 'success', conclusion: 'success' }] },
    };
    expect(prInfo).toEqual(expected);
  });

  // -----------------------------------------------------------------------
  // AS-008: getPRInfo handles 401 Unauthorized
  // -----------------------------------------------------------------------
  it('AS-008: handles 401 Unauthorized error', async () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockErrorRest(401, 'Bad credentials');

    githubModule = await import('../src/github.js');
    const client = githubModule.createGitHubClient();

    await expect(
      client.getPRInfo('https://github.com/owner/repo/pull/42'),
    ).rejects.toThrow();
  });

  // -----------------------------------------------------------------------
  // AS-009: getPRInfo handles 404 Not Found
  // -----------------------------------------------------------------------
  it('AS-008: handles 404 Not Found error', async () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockErrorRest(404, 'Not Found');

    githubModule = await import('../src/github.js');
    const client = githubModule.createGitHubClient();

    let err: unknown;
    try {
      await client.getPRInfo('https://github.com/owner/nonexistent/pull/999');
    } catch (e) {
      err = e;
    }
    expect(err).toBeDefined();
    if (err instanceof Error) {
      expect(err.message).toMatch(/Not Found|404/);
    }
  });

  // -----------------------------------------------------------------------
  // Rate limit (403)
  // -----------------------------------------------------------------------
  it('handles 403 rate limit error', async () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockErrorRest(403, 'Rate limit exceeded');

    githubModule = await import('../src/github.js');
    const client = githubModule.createGitHubClient();

    await expect(
      client.getPRInfo('https://github.com/owner/repo/pull/42'),
    ).rejects.toThrow();
  });

  // -----------------------------------------------------------------------
  // Missing token
  // -----------------------------------------------------------------------
  it('throws when no token is provided', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => githubModule.createGitHubClient()).toThrow('GitHub token not found');
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  // -----------------------------------------------------------------------
  // Missing token
  // -----------------------------------------------------------------------
  it('throws when no token is provided', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => githubModule.createGitHubClient()).toThrow('GitHub token not found');
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  // -----------------------------------------------------------------------
  // CI status null when unavailable
  // -----------------------------------------------------------------------
  it('getPRInfo sets ciStatus to null when CI status is unavailable', async () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockSuccessRest(null);

    githubModule = await import('../src/github.js');
    const client = githubModule.createGitHubClient();
    const prInfo = await client.getPRInfo('https://github.com/owner/repo/pull/42');

    expect(prInfo.ciStatus.state).toBeNull();
  });

  // -----------------------------------------------------------------------
  // AS-009: getPRInfo handles 429 rate limit
  // -----------------------------------------------------------------------
  it('AS-009: handles 429 rate limit error', async () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    mockOctokitInstance = mockErrorRest(429, 'Rate limit exceeded');

    githubModule = await import('../src/github.js');
    const client = githubModule.createGitHubClient();

    let err: unknown;
    try {
      await client.getPRInfo('https://github.com/owner/repo/pull/42');
    } catch (e) {
      err = e;
    }
    expect(err).toBeDefined();
    if (err instanceof Error) {
      expect(err.message).toMatch(/rate limit|429/i);
    }
  });

  // -----------------------------------------------------------------------
  // API call argument verification
  // -----------------------------------------------------------------------
  it('getPRInfo calls Octokit APIs with correct arguments', async () => {
    process.env.GH_TOKEN = DUMMY_TOKEN;
    const rest = mockSuccessRest('pending');
    mockOctokitInstance = rest;

    githubModule = await import('../src/github.js');
    const client = githubModule.createGitHubClient();
    await client.getPRInfo('https://github.com/owner/repo/pull/42');

    const api = rest as unknown as {
      rest: { pulls: { get: ReturnType<typeof vi.fn>; listFiles: ReturnType<typeof vi.fn>; listCommits: ReturnType<typeof vi.fn> }; repos: { getCombinedStatusForRef: ReturnType<typeof vi.fn> } };
    };
    expect(api.rest.pulls.get).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      pull_number: 42,
    });
    expect(api.rest.pulls.listFiles).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      pull_number: 42,
    });
    expect(api.rest.pulls.listCommits).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      pull_number: 42,
    });
    expect(api.rest.repos.getCombinedStatusForRef).toHaveBeenCalledWith({
      owner: 'owner',
      repo: 'repo',
      ref: 'abc123',
    });
  });
});
