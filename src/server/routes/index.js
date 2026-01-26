/**
 * API Routes Aggregator
 *
 * Combines all route modules into a single router.
 */

import { Router } from 'express';
import alertsRouter from './alerts.js';
import dependenciesRouter from './dependencies.js';
import pullRequestsRouter from './pullRequests.js';
import repoRouter from './repo.js';
import { clearCache, getCacheStats } from '../middleware/cache.js';

const router = Router();

// =============================================================================
// Mount Route Modules
// =============================================================================

router.use('/alerts', alertsRouter);
router.use('/dependencies', dependenciesRouter);
router.use('/pull-requests', pullRequestsRouter);
router.use('/repo', repoRouter);

// =============================================================================
// Utility Endpoints
// =============================================================================

/**
 * GET /api/cache/stats
 * Returns cache statistics (development only)
 */
router.get('/cache/stats', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'Not found' });
  }
  res.json(getCacheStats());
});

/**
 * POST /api/cache/clear
 * Clears all cached data (development only)
 */
router.post('/cache/clear', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'Not found' });
  }
  clearCache();
  res.json({ message: 'Cache cleared' });
});

export default router;
