/**
 * In-Memory Cache Middleware
 *
 * Caches API responses to reduce GitHub API calls and improve response times.
 *
 * EXAM TIP (Domain 5): Caching is important for API performance, but be
 * careful - stale cache can hide new security alerts. The default TTL
 * of 5 minutes is a reasonable balance.
 *
 * For production at scale, consider Redis or another distributed cache.
 */

// Simple in-memory cache store
const cacheStore = new Map();

/**
 * Cache middleware factory
 * @param {number} ttlMs - Time-to-live in milliseconds
 * @returns {Function} Express middleware
 */
export function cache(ttlMs) {
  return (req, res, next) => {
    // Generate cache key from request method and URL
    const key = `${req.method}:${req.originalUrl}`;

    // Check for cached response
    const cached = cacheStore.get(key);

    if (cached && (Date.now() - cached.timestamp) < ttlMs) {
      // Return cached response with cache indicator
      return res.json({
        ...cached.data,
        meta: {
          ...cached.data.meta,
          cached: true,
          cachedAt: new Date(cached.timestamp).toISOString(),
        },
      });
    }

    // Override res.json to cache the response before sending
    const originalJson = res.json.bind(res);

    res.json = (data) => {
      // Only cache successful responses
      if (res.statusCode === 200) {
        cacheStore.set(key, {
          data,
          timestamp: Date.now(),
        });
      }

      return originalJson(data);
    };

    next();
  };
}

/**
 * Clear all cached data
 * Useful for forcing fresh data fetch
 */
export function clearCache() {
  cacheStore.clear();
}

/**
 * Clear a specific cache key
 * @param {string} key - Cache key to clear
 */
export function clearCacheKey(key) {
  cacheStore.delete(key);
}

/**
 * Get cache statistics
 * @returns {Object} Cache stats
 */
export function getCacheStats() {
  return {
    size: cacheStore.size,
    keys: Array.from(cacheStore.keys()),
  };
}
