/**
 * Pull Requests Routes
 *
 * Fetches PRs that include dependency changes and correlates them
 * with Dependency Review status.
 *
 * EXAM TIP (Domain 3 - 35%): The Dependency Review action runs on PRs
 * and compares the dependency manifest before and after the change.
 * It can:
 * 1. Block PRs that introduce new vulnerabilities
 * 2. Block PRs that add dependencies with prohibited licenses
 * 3. Provide a summary comment on the PR
 *
 * Dependabot creates PRs automatically to fix vulnerable dependencies.
 * Understanding how to review and merge these PRs safely is key.
 */

import { Router } from 'express';
import { getGitHubClient, extractRateLimit } from '../github/client.js';
import { config } from '../config.js';
import { cache } from '../middleware/cache.js';

const router = Router();

/**
 * GET /api/pull-requests
 * Returns PRs with dependency changes and dependency review status
 *
 * Query Parameters:
 * - status: 'open' | 'closed' | 'all' (default: 'all')
 */
router.get('/', cache(config.cacheTTL), async (req, res, next) => {
  try {
    const { status = 'all' } = req.query;
    const octokit = getGitHubClient();

    // ==========================================================================
    // Fetch Pull Requests
    // ==========================================================================

    const { data: prs, headers } = await octokit.rest.pulls.list({
      owner: config.owner,
      repo: config.repo,
      state: status === 'all' ? 'all' : status,
      per_page: 50,
      sort: 'updated',
      direction: 'desc',
    });

    // ==========================================================================
    // Filter for Dependency-Related PRs
    // ==========================================================================
    // EXAM TIP: Dependabot PRs are created by 'dependabot[bot]' user
    // They follow specific naming conventions like "Bump X from Y to Z"

    const dependencyPRCandidates = prs.filter(pr =>
      pr.user.login === 'dependabot[bot]' ||
      pr.title.toLowerCase().includes('bump') ||
      pr.title.toLowerCase().includes('dependency') ||
      pr.title.toLowerCase().includes('dependencies') ||
      pr.title.toLowerCase().includes('upgrade') ||
      pr.title.toLowerCase().includes('update') ||
      pr.title.toLowerCase().includes('security')
    );

    // Limit to avoid rate limiting when fetching details
    const prsToProcess = dependencyPRCandidates.slice(0, 15);

    // ==========================================================================
    // Enrich PRs with File and Check Information
    // ==========================================================================

    const enrichedPRs = await Promise.all(
      prsToProcess.map(async (pr) => {
        try {
          // Get files changed in PR
          const { data: files } = await octokit.rest.pulls.listFiles({
            owner: config.owner,
            repo: config.repo,
            pull_number: pr.number,
            per_page: 100,
          });

          // Check if package files were modified
          const packageJsonFile = files.find(f => f.filename === 'package.json');
          const lockfileFile = files.find(f =>
            f.filename === 'package-lock.json' ||
            f.filename === 'yarn.lock' ||
            f.filename === 'pnpm-lock.yaml'
          );

          // Get check runs for dependency review status
          const { data: checks } = await octokit.rest.checks.listForRef({
            owner: config.owner,
            repo: config.repo,
            ref: pr.head.sha,
          });

          // Find dependency review check
          // EXAM TIP: The dependency-review-action creates a check named
          // "Dependency Review" or similar, depending on configuration
          const depReviewCheck = checks.check_runs.find(c =>
            c.name.toLowerCase().includes('dependency') ||
            c.name.toLowerCase().includes('review')
          );

          // Find other relevant checks
          const codeqlCheck = checks.check_runs.find(c =>
            c.name.toLowerCase().includes('codeql')
          );

          return {
            number: pr.number,
            title: pr.title,
            author: pr.user.login,
            authorAvatar: pr.user.avatar_url,
            state: pr.state,
            isDraft: pr.draft,
            createdAt: pr.created_at,
            updatedAt: pr.updated_at,
            mergedAt: pr.merged_at,
            closedAt: pr.closed_at,

            // Dependabot-specific info
            isDependabot: pr.user.login === 'dependabot[bot]',

            // Files changed
            filesChanged: {
              total: files.length,
              packageJson: !!packageJsonFile,
              lockfile: !!lockfileFile,
              additions: files.reduce((sum, f) => sum + f.additions, 0),
              deletions: files.reduce((sum, f) => sum + f.deletions, 0),
            },

            // Dependency Review status
            dependencyReview: depReviewCheck ? {
              name: depReviewCheck.name,
              status: depReviewCheck.status,
              conclusion: depReviewCheck.conclusion,
              startedAt: depReviewCheck.started_at,
              completedAt: depReviewCheck.completed_at,
              detailsUrl: depReviewCheck.details_url,
              htmlUrl: depReviewCheck.html_url,
            } : null,

            // CodeQL status
            codeQLReview: codeqlCheck ? {
              name: codeqlCheck.name,
              status: codeqlCheck.status,
              conclusion: codeqlCheck.conclusion,
              detailsUrl: codeqlCheck.details_url,
            } : null,

            // Links
            htmlUrl: pr.html_url,
            diffUrl: pr.diff_url,
          };
        } catch (err) {
          // If we fail to enrich a PR, return basic info
          console.warn(`Failed to enrich PR #${pr.number}:`, err.message);
          return {
            number: pr.number,
            title: pr.title,
            author: pr.user.login,
            state: pr.state,
            createdAt: pr.created_at,
            isDependabot: pr.user.login === 'dependabot[bot]',
            htmlUrl: pr.html_url,
            enrichmentError: err.message,
          };
        }
      })
    );

    // ==========================================================================
    // Response
    // ==========================================================================

    res.json({
      data: {
        total: enrichedPRs.length,
        totalDependabotPRs: enrichedPRs.filter(pr => pr.isDependabot).length,
        pullRequests: enrichedPRs,
      },
      meta: {
        cached: false,
        fetchedAt: new Date().toISOString(),
        rateLimit: extractRateLimit(headers),
        filters: { status },
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/pull-requests/:number
 * Returns detailed information about a single PR
 */
router.get('/:number', cache(config.cacheTTL), async (req, res, next) => {
  try {
    const { number } = req.params;
    const octokit = getGitHubClient();

    const { data: pr, headers } = await octokit.rest.pulls.get({
      owner: config.owner,
      repo: config.repo,
      pull_number: parseInt(number, 10),
    });

    res.json({
      data: {
        number: pr.number,
        title: pr.title,
        body: pr.body,
        author: pr.user.login,
        state: pr.state,
        createdAt: pr.created_at,
        htmlUrl: pr.html_url,
      },
      meta: {
        cached: false,
        fetchedAt: new Date().toISOString(),
        rateLimit: extractRateLimit(headers),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
