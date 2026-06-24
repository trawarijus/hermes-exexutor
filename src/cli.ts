import { Command } from 'commander';
import { loadConfig } from './config.js';
import { createGitHubClient, parsePRUrl } from './github.js';
import { formatHuman } from './formatters/human.js';
import { formatJson } from './formatters/json.js';
import { checkPRDescription, checkPRTemplate, checkCI, checkUnwantedFiles, checkCommitMessages, checkDiffSize, checkTestCoverage, checkCustomRules } from './checks/index.js';
import type { Config, CheckResult, PRInfo } from './types.js';

const PR_URL_REGEX = /^https?:\/\/github\.com\/.+\/.+\/pull\/\d+$/;

export function buildChecks(prInfo: PRInfo, config: Config): CheckResult[] {
  return [
    {
      name: 'PR Title Length',
      status: prInfo.title.length <= 80 ? 'pass' : 'warning',
      message: `Title is ${prInfo.title.length} characters (max 80)`,
    },
    checkPRDescription(prInfo, config),
    checkPRTemplate(prInfo, config),
    checkUnwantedFiles(prInfo, config),
    {
      name: 'File Count',
      status: prInfo.files.length <= 20 ? 'pass' : 'warning',
      message: `${prInfo.files.length} files changed`,
    },
    {
      name: 'CI Status',
      status:
        prInfo.ciStatus.state === 'success'
          ? 'pass'
          : prInfo.ciStatus.state === 'pending'
            ? 'warning'
            : prInfo.ciStatus.state === null
              ? 'error'
              : 'fail',
      message: prInfo.ciStatus.state
        ? `CI status: ${prInfo.ciStatus.state}`
        : 'CI status not available',
    },
    checkCommitMessages(prInfo, config),
    checkDiffSize(prInfo, config),
    checkTestCoverage(prInfo, config),
    checkCustomRules(prInfo, config),
  ];
}

export function createProgram(): Command {
  const program = new Command();

  program
    .name('pr-check')
    .description('Analyze GitHub PRs for common quality issues')
    .version('0.1.0');

  program
    .option('-t, --token <token>', 'GitHub token (default: GH_TOKEN or GITHUB_TOKEN env)')
    .option('--config <path>', 'Path to config file (default: .prcheck.yml)')
    .option('--wait', 'Wait for pending CI checks to complete (polls every 2s, max 30s)')
    .option('--json', 'Output results in JSON format')
    .argument('<pr-url>', 'GitHub PR URL')
    .action(async (prUrl: string, opts: { config?: string; token?: string; json?: boolean; wait?: boolean }) => {
      // Load config before parsing the URL
      const config = loadConfig(opts.config);
      if (!PR_URL_REGEX.test(prUrl)) {
        console.error(
          'Error: Invalid PR URL. Expected format: https://github.com/owner/repo/pull/123',
        );
        process.exit(1);
      }

      if (!opts.json) {
        console.log(`Checking PR: ${prUrl}`);
      }

      // Parse the URL and fetch PR info
      try {
        const { owner, repo, number } = parsePRUrl(prUrl);
        const client = createGitHubClient(opts.token);
        const prInfo = await client.getPRInfo(prUrl);

        if (!opts.json) {
          console.log(`  Owner: ${owner}`);
          console.log(`  Repo: ${repo}`);
          console.log(`  PR #${number}`);
          console.log(`  Title: ${prInfo.title}`);
          console.log(`  Author: ${prInfo.author}`);
          console.log(`  Files changed: ${prInfo.files.length}`);
          if (prInfo.ciStatus.state) {
            console.log(`  CI Status: ${prInfo.ciStatus.state}`);
          }
        }

        // Build check results and format output
        const effectiveConfig = {
          ...config,
          waitForCi: opts.wait !== undefined ? opts.wait : config.waitForCi,
        };
        const results = buildChecks(prInfo, config);
        const ciResult = await checkCI(prInfo, effectiveConfig);
        results.push(ciResult);
        const output = opts.json ? formatJson(results) : formatHuman(results);
        console.log(output);

        // Determine exit code based on check results (AS-002/AS-003)
        const hasFailOrError = results.some((r) => r.status === 'fail' || r.status === 'error');
        process.exit(hasFailOrError ? 1 : 0);

        // Attach config and PR info for downstream use
        (program as unknown as { _prConfig: Config })._prConfig = config;
        (program as unknown as { _prInfo: unknown })._prInfo = prInfo;
      } catch (err) {
        if (err instanceof TypeError && err.message.startsWith('Invalid PR URL')) {
          console.error('Error: Invalid PR URL format');
          process.exit(1);
        }
        // Build a single error check result instead of crashing
        const errorResults: CheckResult[] = [
          {
            name: 'PR Fetch',
            status: 'error',
            message: `Could not fetch PR details: ${err instanceof Error ? err.message : String(err)}`,
          },
        ];
        const output = opts.json ? formatJson(errorResults) : formatHuman(errorResults);
        console.error(output);
      }
    });

  return program;
}

export function runCLI(argv: string[] = process.argv): void {
  const program = createProgram();
  program.parseAsync(argv).catch((err) => {
    console.error('Unexpected error:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
