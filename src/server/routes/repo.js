/**
 * Repository Info Routes
 *
 * Provides basic information about the monitored repository.
 */

import { Router } from 'express';
import { getGitHubClient, extractRateLimit } from '../github/client.js';
import { config } from '../config.js';
import { cache } from '../middleware/cache.js';

const router = Router();

/**
 * GET /api/repo
 * Returns repository metadata and GHAS status
 */
router.get('/', cache(config.cacheTTL), async (req, res, next) => {
  try {
    const octokit = getGitHubClient();

    // Fetch repository information
    const { data: repo, headers } = await octokit.rest.repos.get({
      owner: config.owner,
      repo: config.repo,
    });

    res.json({
      data: {
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        visibility: repo.visibility,
        defaultBranch: repo.default_branch,
        htmlUrl: repo.html_url,

        // Security features status
        securityFeatures: {
          // EXAM TIP: These indicate which GHAS features are enabled
          vulnerabilityAlerts: repo.security_and_analysis?.dependabot_security_updates?.status === 'enabled',
          secretScanning: repo.security_and_analysis?.secret_scanning?.status === 'enabled',
          secretScanningPushProtection: repo.security_and_analysis?.secret_scanning_push_protection?.status === 'enabled',
        },

        // Stats
        stats: {
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          openIssues: repo.open_issues_count,
        },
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
