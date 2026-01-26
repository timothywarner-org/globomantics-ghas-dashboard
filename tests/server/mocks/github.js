/**
 * GitHub API Mocks
 *
 * Mock data and mock implementations for GitHub API responses.
 */

import { vi } from 'vitest';

// =============================================================================
// Mock Data
// =============================================================================

export const mockRepository = {
  name: 'globomantics-ghas-dashboard',
  full_name: 'test-org/globomantics-ghas-dashboard',
  description: 'GHAS Dashboard for testing',
  visibility: 'public',
  default_branch: 'main',
  html_url: 'https://github.com/test-org/globomantics-ghas-dashboard',
  stargazers_count: 42,
  forks_count: 10,
  open_issues_count: 5,
  security_and_analysis: {
    dependabot_security_updates: { status: 'enabled' },
    secret_scanning: { status: 'enabled' },
    secret_scanning_push_protection: { status: 'enabled' },
  },
};

export const mockDependabotAlerts = [
  {
    number: 1,
    state: 'open',
    dependency: {
      package: { name: 'lodash', ecosystem: 'npm' },
      manifest_path: 'package.json',
      scope: 'runtime',
    },
    security_advisory: {
      ghsa_id: 'GHSA-1234-5678-abcd',
      cve_id: 'CVE-2021-12345',
      summary: 'Prototype Pollution in lodash',
      description: 'Vulnerable to prototype pollution.',
      severity: 'critical',
      cvss: { score: 9.8, vector_string: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H' },
      cwes: [{ cwe_id: 'CWE-1321', name: 'Improperly Controlled Modification of Object Prototype Attributes' }],
      published_at: '2021-01-01T00:00:00Z',
      references: [{ url: 'https://nvd.nist.gov/vuln/detail/CVE-2021-12345' }],
    },
    security_vulnerability: {
      vulnerable_version_range: '< 4.17.21',
      first_patched_version: { identifier: '4.17.21' },
    },
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z',
    dismissed_at: null,
    dismissed_by: null,
    dismissed_reason: null,
    fixed_at: null,
    html_url: 'https://github.com/test-org/repo/security/dependabot/1',
  },
  {
    number: 2,
    state: 'open',
    dependency: {
      package: { name: 'axios', ecosystem: 'npm' },
      manifest_path: 'package.json',
      scope: 'runtime',
    },
    security_advisory: {
      ghsa_id: 'GHSA-abcd-1234-5678',
      cve_id: 'CVE-2022-67890',
      summary: 'Server-Side Request Forgery in axios',
      description: 'SSRF vulnerability.',
      severity: 'high',
      cvss: { score: 7.5, vector_string: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:H/A:N' },
      cwes: [{ cwe_id: 'CWE-918', name: 'Server-Side Request Forgery' }],
      published_at: '2022-06-01T00:00:00Z',
      references: [{ url: 'https://nvd.nist.gov/vuln/detail/CVE-2022-67890' }],
    },
    security_vulnerability: {
      vulnerable_version_range: '< 0.21.2',
      first_patched_version: { identifier: '0.21.2' },
    },
    created_at: '2024-01-05T00:00:00Z',
    updated_at: '2024-01-05T00:00:00Z',
    dismissed_at: null,
    dismissed_by: null,
    dismissed_reason: null,
    fixed_at: null,
    html_url: 'https://github.com/test-org/repo/security/dependabot/2',
  },
  {
    number: 3,
    state: 'open',
    dependency: {
      package: { name: 'minimist', ecosystem: 'npm' },
      manifest_path: 'package.json',
      scope: 'runtime',
    },
    security_advisory: {
      ghsa_id: 'GHSA-efgh-9012-ijkl',
      cve_id: 'CVE-2023-11111',
      summary: 'Prototype Pollution in minimist',
      description: 'Minimal severity issue.',
      severity: 'low',
      cvss: { score: 3.1, vector_string: 'CVSS:3.1/AV:N/AC:H/PR:L/UI:N/S:U/C:N/I:L/A:N' },
      cwes: [],
      published_at: '2023-01-01T00:00:00Z',
      references: [],
    },
    security_vulnerability: {
      vulnerable_version_range: '< 1.2.6',
      first_patched_version: { identifier: '1.2.6' },
    },
    created_at: '2024-01-10T00:00:00Z',
    updated_at: '2024-01-10T00:00:00Z',
    dismissed_at: null,
    dismissed_by: null,
    dismissed_reason: null,
    fixed_at: null,
    html_url: 'https://github.com/test-org/repo/security/dependabot/3',
  },
];

export const mockPullRequests = [
  {
    number: 10,
    title: 'Bump lodash from 4.17.20 to 4.17.21',
    user: { login: 'dependabot[bot]', avatar_url: 'https://avatars.githubusercontent.com/...' },
    state: 'open',
    draft: false,
    created_at: '2024-01-15T00:00:00Z',
    updated_at: '2024-01-15T12:00:00Z',
    merged_at: null,
    closed_at: null,
    head: { sha: 'abc123def456' },
    html_url: 'https://github.com/test-org/repo/pull/10',
    diff_url: 'https://github.com/test-org/repo/pull/10.diff',
  },
  {
    number: 11,
    title: 'Update dependencies for security fixes',
    user: { login: 'developer', avatar_url: 'https://avatars.githubusercontent.com/...' },
    state: 'open',
    draft: false,
    created_at: '2024-01-16T00:00:00Z',
    updated_at: '2024-01-16T12:00:00Z',
    merged_at: null,
    closed_at: null,
    head: { sha: 'def456abc789' },
    html_url: 'https://github.com/test-org/repo/pull/11',
    diff_url: 'https://github.com/test-org/repo/pull/11.diff',
  },
];

export const mockPullRequestFiles = [
  { filename: 'package.json', additions: 2, deletions: 2 },
  { filename: 'package-lock.json', additions: 100, deletions: 50 },
];

export const mockCheckRuns = {
  check_runs: [
    {
      name: 'Dependency Review',
      status: 'completed',
      conclusion: 'success',
      started_at: '2024-01-15T10:00:00Z',
      completed_at: '2024-01-15T10:05:00Z',
      details_url: 'https://github.com/test-org/repo/runs/12345',
      html_url: 'https://github.com/test-org/repo/runs/12345',
    },
    {
      name: 'CodeQL Analysis',
      status: 'completed',
      conclusion: 'success',
      started_at: '2024-01-15T10:00:00Z',
      completed_at: '2024-01-15T10:10:00Z',
      details_url: 'https://github.com/test-org/repo/runs/12346',
    },
  ],
};

export const mockRateLimitHeaders = {
  'x-ratelimit-remaining': '4999',
  'x-ratelimit-limit': '5000',
  'x-ratelimit-reset': `${Math.floor(Date.now() / 1000) + 3600}`,
  'x-ratelimit-used': '1',
};

// =============================================================================
// Mock Octokit Factory
// =============================================================================

export function createMockOctokit() {
  return {
    rest: {
      repos: {
        get: vi.fn().mockResolvedValue({
          data: mockRepository,
          headers: mockRateLimitHeaders,
        }),
      },
      dependabot: {
        listAlertsForRepo: vi.fn().mockResolvedValue({
          data: mockDependabotAlerts,
          headers: mockRateLimitHeaders,
        }),
        getAlert: vi.fn().mockResolvedValue({
          data: mockDependabotAlerts[0],
          headers: mockRateLimitHeaders,
        }),
      },
      pulls: {
        list: vi.fn().mockResolvedValue({
          data: mockPullRequests,
          headers: mockRateLimitHeaders,
        }),
        get: vi.fn().mockResolvedValue({
          data: { ...mockPullRequests[0], body: 'PR description body' },
          headers: mockRateLimitHeaders,
        }),
        listFiles: vi.fn().mockResolvedValue({
          data: mockPullRequestFiles,
          headers: mockRateLimitHeaders,
        }),
      },
      checks: {
        listForRef: vi.fn().mockResolvedValue({
          data: mockCheckRuns,
          headers: mockRateLimitHeaders,
        }),
      },
    },
  };
}
