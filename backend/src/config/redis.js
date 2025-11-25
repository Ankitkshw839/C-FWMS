/**
 * Redis Configuration
 * Caching layer for improved performance
 */

const redis = require('redis');

let client = null;

/**
 * Initialize Redis connection
 */
async function connectRedis() {
  try {
    client = redis.createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: (retries) => {
          // Fail fast if Redis is not available
          if (retries > 2) {
            return new Error('Redis not available');
          }
          return Math.min(retries * 100, 500);
        },
      },
    });

    client.on('error', (err) => {
      // Silently handle errors - will be logged on connection attempt
    });

    client.on('connect', () => {
      console.log('🔄 Redis: Connecting...');
    });

    client.on('ready', () => {
      console.log('✅ Redis: Connected and ready');
    });

    client.on('end', () => {
      console.log('⚠️  Redis: Connection closed');
    });

    await client.connect();
    return client;
  } catch (error) {
    console.warn('⚠️  Redis: Not available - continuing without cache');
    console.log('   💡 To enable caching: Install Redis and set REDIS_URL in .env');
    client = null;
    return null;
  }
}

/**
 * Get Redis client instance
 */
function getRedisClient() {
  return client;
}

/**
 * Cache middleware for Express routes
 * @param {number} duration - Cache duration in seconds
 */
function cacheMiddleware(duration = 300) {
  return async (req, res, next) => {
    if (!client || !client.isReady) {
      return next();
    }

    const key = `cache:${req.originalUrl || req.url}`;

    try {
      const cachedData = await client.get(key);

      if (cachedData) {
        return res.json(JSON.parse(cachedData));
      }

      // Store original res.json function
      const originalJson = res.json.bind(res);

      // Override res.json to cache the response
      res.json = (data) => {
        // Cache the data
        client.setEx(key, duration, JSON.stringify(data)).catch((err) => {
          console.error('Cache set error:', err);
        });

        // Call the original json function
        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  };
}

/**
 * Clear cache by pattern
 * @param {string} pattern - Redis key pattern (e.g., 'cache:*')
 */
async function clearCache(pattern = 'cache:*') {
  if (!client || !client.isReady) {
    return;
  }

  try {
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
      console.log(`✅ Cleared ${keys.length} cache entries`);
    }
  } catch (error) {
    console.error('Clear cache error:', error);
  }
}

/**
 * Set cache value
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {number} duration - Cache duration in seconds
 */
async function setCache(key, value, duration = 300) {
  if (!client || !client.isReady) {
    return false;
  }

  try {
    await client.setEx(key, duration, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Set cache error:', error);
    return false;
  }
}

/**
 * Get cache value
 * @param {string} key - Cache key
 */
async function getCache(key) {
  if (!client || !client.isReady) {
    return null;
  }

  try {
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Get cache error:', error);
    return null;
  }
}

/**
 * Delete cache value
 * @param {string} key - Cache key
 */
async function deleteCache(key) {
  if (!client || !client.isReady) {
    return false;
  }

  try {
    await client.del(key);
    return true;
  } catch (error) {
    console.error('Delete cache error:', error);
    return false;
  }
}

/**
 * Close Redis connection
 */
async function disconnectRedis() {
  if (client) {
    await client.quit();
    console.log('✅ Redis: Disconnected');
  }
}

module.exports = {
  connectRedis,
  disconnectRedis,
  getRedisClient,
  cacheMiddleware,
  clearCache,
  setCache,
  getCache,
  deleteCache,
};
