const Redis = require('ioredis');

class InMemoryStore {
  constructor() {
    this.store = new Map();
  }
  async connect() { return true; }
  async set(key, value, mode, ttl) {
    this.store.set(key, value);
    if (ttl) setTimeout(() => this.store.delete(key), ttl * 1000);
    return 'OK';
  }
  async get(key) { return this.store.get(key) ?? null; }
  async del(key) { this.store.delete(key); return 1; }
  async exists(key) { return this.store.has(key) ? 1 : 0; }
}

function createRedisClient() {
  const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  if (!url) return new InMemoryStore();
  const client = new Redis(url, { lazyConnect: true, enableOfflineQueue: false });
  client.on('error', () => {});
  return client;
}

const redisClient = createRedisClient();
module.exports = { redisClient };
