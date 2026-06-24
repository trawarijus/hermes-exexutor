export interface CheckResult {
  name: string;
  status: 'pass' | 'fail' | 'warning' | 'error';
  message: string;
  details?: string;
}

export interface ConfigRule {
  name: string;
  description?: string;
  check: string;
  severity?: 'warning' | 'fail' | 'error';
}

export interface Config {
  checks?: {
    strict?: boolean;
    'max-diff-lines'?: number;
    'coverage-threshold'?: number;
  };
  unwantedFiles?: string[];
  commitTypes?: string[];
  prTemplate?: string;
  rules?: ConfigRule[];
  waitForCi?: boolean;
}

export interface CheckRun {
  name: string;
  status: string;
  conclusion: string | null;
}

export interface CIStatus {
  state: 'success' | 'failure' | 'pending' | null;
  checks: CheckRun[];
}

export interface PRInfo {
  owner: string;
  repo: string;
  number: number;
  title: string;
  body: string | null;
  author: string;
  files: string[];
  totalDiffLines?: number;
  commitMessages: string[];
  ciStatus: CIStatus;
}

export interface GitHubClient {
  getPRInfo(url: string): Promise<PRInfo>;
}
