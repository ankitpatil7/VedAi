import { connection } from '../queues/generationQueue';

class InMemoryCache {
  private cache = new Map<string, { value: any; expiresAt: number }>();
  private maxItems = 200;

  set(key: string, value: any, ttlSeconds: number) {
    if (this.cache.size >= this.maxItems) {
      // Evict oldest item (first key in insertion order)
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  del(key: string) {
    this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }
}

const memoryCache = new InMemoryCache();

export const cacheService = {
  /**
   * Retrieves a cached value.
   * If Redis is connected, it attempts to fetch from Redis.
   * Otherwise, it falls back to the in-memory cache.
   */
  async get<T>(key: string): Promise<T | null> {
    if (connection && connection.status === 'ready') {
      try {
        const val = await connection.get(key);
        if (val) {
          return JSON.parse(val) as T;
        }
      } catch (err) {
        console.warn(`[Cache] Redis GET error for key "${key}", falling back to memory:`, err);
      }
    }
    return memoryCache.get(key) as T | null;
  },

  /**
   * Caches a value with a specific TTL (in seconds).
   * Saves to both in-memory cache and Redis (if connected).
   */
  async set<T>(key: string, value: T, ttlSeconds: number = 3600): Promise<void> {
    // Save to memory cache as fallback
    memoryCache.set(key, value, ttlSeconds);

    if (connection && connection.status === 'ready') {
      try {
        const jsonString = JSON.stringify(value);
        await connection.setex(key, ttlSeconds, jsonString);
      } catch (err) {
        console.warn(`[Cache] Redis SET error for key "${key}":`, err);
      }
    }
  },

  /**
   * Deletes a cached value from both in-memory and Redis cache.
   */
  async del(key: string): Promise<void> {
    memoryCache.del(key);

    if (connection && connection.status === 'ready') {
      try {
        await connection.del(key);
      } catch (err) {
        console.warn(`[Cache] Redis DEL error for key "${key}":`, err);
      }
    }
  },

  /**
   * Clears the local in-memory cache.
   */
  async clearLocal(): Promise<void> {
    memoryCache.clear();
  }
};
