// Simple LRU + TTL cache (no external dependency)
// Usage: const cache = require('./cache');

const maxEntries = parseInt(process.env.CACHE_MAX_ENTRIES || '200', 10);
const ttlMs = (parseInt(process.env.CACHE_TTL_SECONDS || '300', 10)) * 1000;

class SimpleLRUCache {
  constructor(max = 200, ttl = 300000) {
    this.max = max;
    this.ttl = ttl;
    // Map preserves insertion order: oldest = first
    // We'll store: key -> { value, expiresAt }
    this.map = new Map();
  }

  _isExpired(entry) {
    if (!entry) return true;
    if (!entry.expiresAt) return false;
    return Date.now() > entry.expiresAt;
  }

  _ensureCapacity() {
    while (this.map.size > this.max) {
      // delete oldest entry (first key)
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) this.map.delete(oldestKey);
      else break;
    }
  }

  get(key) {
    const entry = this.map.get(key);
    if (!entry) return undefined;

    if (this._isExpired(entry)) {
      this.map.delete(key);
      return undefined;
    }

    // Move key to the end to mark it as recently used
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  set(key, value, options = {}) {
    const ttl = ('ttl' in options) ? options.ttl : this.ttl;
    const expiresAt = ttl > 0 ? Date.now() + ttl : null;

    // If key exists, remove it so we can re-insert at the end
    if (this.map.has(key)) this.map.delete(key);

    this.map.set(key, { value, expiresAt });

    // ensure we do not exceed capacity
    this._ensureCapacity();
    return true;
  }

  delete(key) {
    return this.map.delete(key);
  }

  clear() {
    this.map.clear();
  }

  info() {
    // approximate count of non-expired entries
    let validCount = 0;
    const now = Date.now();
    for (const [k, entry] of this.map) {
      if (!entry.expiresAt || entry.expiresAt > now) validCount++;
    }
    return {
      max: this.max,
      ttl_ms: this.ttl,
      size: this.map.size,
      validCount
    };
  }
}

// export singleton instance
const cacheInstance = new SimpleLRUCache(maxEntries, ttlMs);

module.exports = {
  get: (key) => cacheInstance.get(key),
  set: (key, val) => cacheInstance.set(key, val),
  del: (key) => cacheInstance.delete(key),
  reset: () => cacheInstance.clear(),
  info: () => cacheInstance.info()
};
