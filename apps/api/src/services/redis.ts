import { createClient } from 'redis';

export const redis = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redis.on('error', (err) => console.error('❌ Redis Client Error:', err));
redis.on('connect', () => console.log('✅ Redis connected'));
redis.on('ready', () => console.log('✅ Redis ready'));

// Connect to Redis
export async function connectRedis() {
    try {
        await redis.connect();
        console.log('🔌 Redis connection established');
    } catch (error) {
        console.error('❌ Failed to connect to Redis:', error);
        console.log('⚠️  Continuing without Redis - real-time features will be disabled');
    }
}

// Graceful shutdown
process.on('SIGINT', async () => {
    await redis.quit();
    process.exit(0);
});
