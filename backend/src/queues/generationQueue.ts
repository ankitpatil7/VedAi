import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

// Setup Redis connection options
export const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null, // Required by BullMQ
  enableOfflineQueue: false, // Fail immediately if Redis is down
});

connection.on('connect', () => {
  console.log('Successfully connected to Redis instance.');
});

connection.on('error', (err) => {
  console.error('Redis connection error:', err);
});

// Create BullMQ Queue for AI assessment generation
export const generationQueue = new Queue('assessment-generation', {
  connection: connection as any,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});
