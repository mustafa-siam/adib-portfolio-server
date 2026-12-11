import mongoose from 'mongoose';
import { config } from './env';

/**
 * Serverless-safe MongoDB connection.
 *
 * Vercel may reuse a function instance for several requests, so we cache the
 * connection/promise on `globalThis` to avoid opening a new pool on every
 * invocation (and to reuse it across hot reloads in development).
 */
type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithCache = globalThis as typeof globalThis & {
  __mongooseCache?: MongooseCache;
};

const cache: MongooseCache = globalWithCache.__mongooseCache ?? {
  conn: null,
  promise: null,
};
globalWithCache.__mongooseCache = cache;

const dbConnection = async (): Promise<typeof mongoose> => {
  if (cache.conn) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(config.MONGO_URI, {
      // Fail fast instead of buffering queries before the connection is ready.
      // The request middleware below always awaits this function first.
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    // Reset so the next request can retry a failed cold-start connection.
    cache.promise = null;
    throw error;
  }

  return cache.conn;
};

export const isDbConnected = (): boolean => mongoose.connection.readyState === 1;

export default dbConnection;
