import { createClient, RedisClientType } from 'redis';
import { logger } from './logger';
import { config } from './index';

class RedisClient {
  private client: RedisClientType | null = null;
  private isConnected: boolean = false;
  private enabled: boolean = config.redis.enabled;

  constructor() {
    if (this.enabled) {
      this.client = createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        password: process.env.REDIS_PASSWORD || undefined,
        socket: {
          reconnectStrategy: (retries) => {
            if (retries > 10) {
              logger.error('Redis connection failed after 10 retries');
              return new Error('Redis connection failed');
            }
            return Math.min(retries * 50, 1000);
          },
        },
      });
      this.setupEventHandlers();
      this.connect().catch((err) => {
        logger.warn('Redis disabled: connection failed, backend will continue without Redis. Error:', err);
        this.enabled = false;
        this.client = null;
      });
    } else {
      logger.info('Redis is disabled by config. Backend will run without Redis.');
    }
  }

  private setupEventHandlers(): void {
    if (!this.client) return;
    this.client.on('connect', () => {
      logger.info('Redis client connected');
    });
    this.client.on('ready', () => {
      logger.info('Redis client ready');
      this.isConnected = true;
    });
    this.client.on('error', (error) => {
      logger.error('Redis client error:', error);
      this.isConnected = false;
    });
    this.client.on('end', () => {
      logger.info('Redis client disconnected');
      this.isConnected = false;
    });
    this.client.on('reconnecting', () => {
      logger.info('Redis client reconnecting');
    });
  }

  async connect(): Promise<void> {
    if (!this.enabled || !this.client) return;
    try {
      if (!this.isConnected) {
        await this.client.connect();
      }
    } catch (error) {
      logger.warn('Failed to connect to Redis, backend will continue without Redis:', error);
      this.enabled = false;
      this.client = null;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.enabled || !this.client) return;
    try {
      if (this.isConnected) {
        await this.client.disconnect();
      }
    } catch (error) {
      logger.warn('Failed to disconnect from Redis:', error);
    }
  }

  getClient(): RedisClientType | null {
    return this.client;
  }

  isReady(): boolean {
    return this.enabled && this.isConnected;
  }

  // Cache operations
  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (!this.enabled || !this.client) return;
    try {
      if (ttl) {
        await this.client.setEx(key, ttl, value);
      } else {
        await this.client.set(key, value);
      }
    } catch (error) {
      logger.warn('Redis SET error (ignored):', error);
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.enabled || !this.client) return null;
    try {
      return await this.client.get(key);
    } catch (error) {
      logger.warn('Redis GET error (ignored):', error);
      return null;
    }
  }

  async del(key: string): Promise<void> {
    if (!this.enabled || !this.client) return;
    try {
      await this.client.del(key);
    } catch (error) {
      logger.warn('Redis DEL error (ignored):', error);
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!this.enabled || !this.client) return false;
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.warn('Redis EXISTS error (ignored):', error);
      return false;
    }
  }

  async setObject(key: string, value: object, ttl?: number): Promise<void> {
    if (!this.enabled) return;
    try {
      const serialized = JSON.stringify(value);
      await this.set(key, serialized, ttl);
    } catch (error) {
      logger.warn('Redis SET OBJECT error (ignored):', error);
    }
  }

  async getObject<T>(key: string): Promise<T | null> {
    if (!this.enabled) return null;
    try {
      const value = await this.get(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (error) {
      logger.warn('Redis GET OBJECT error (ignored):', error);
      return null;
    }
  }

  // Session operations
  async setSession(sessionId: string, sessionData: object, ttl: number = 86400): Promise<void> {
    if (!this.enabled) return;
    const key = `session:${sessionId}`;
    await this.setObject(key, sessionData, ttl);
  }

  async getSession<T>(sessionId: string): Promise<T | null> {
    if (!this.enabled) return null;
    const key = `session:${sessionId}`;
    return await this.getObject<T>(key);
  }

  async deleteSession(sessionId: string): Promise<void> {
    if (!this.enabled) return;
    const key = `session:${sessionId}`;
    await this.del(key);
  }

  // Cache invalidation patterns
  async invalidatePattern(pattern: string): Promise<void> {
    if (!this.enabled || !this.client) return;
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
    } catch (error) {
      logger.warn('Redis INVALIDATE PATTERN error (ignored):', error);
    }
  }
}

// Create singleton instance
const redisClient = new RedisClient();

export { redisClient };
export default redisClient;