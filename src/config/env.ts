import path from 'path';
import dotenv from 'dotenv';
import { z } from 'zod';

/**
 * Load the local .env file when it exists (development / local production).
 *
 * On Vercel there is no .env file: environment variables are injected by the
 * platform. dotenv silently does nothing when the file is missing, so this is
 * safe in both environments.
 */
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).optional().default('development'),
  PORT: z.string().regex(/^\d+$/, 'PORT must be a number').optional().default('5000'),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  // Optional: can be derived from VERCEL_URL on Vercel.
  CLIENT_URI: z.string().url('CLIENT_URI must be a valid URL').optional(),
  SERVER_URI: z.string().url('SERVER_URI must be a valid URL').optional(),
  CORS_ORIGINS: z.string().min(1, 'CORS_ORIGINS is required').optional(),
  CLERK_WEBHOOK_SECRET: z
    .string()
    .min(1, 'CLERK_WEBHOOK_SECRET is required')
    .optional()
    .default(''),
  CLERK_SECRET_KEY: z.string().min(1, 'CLERK_SECRET_KEY is required'),
  CLERK_PUBLISHABLE_KEY: z.string().min(1, 'CLERK_PUBLISHABLE_KEY is required'),
  CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY is required'),
  CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET is required'),
  CLOUDINARY_CLOUD_NAME: z.string().min(1, 'CLOUDINARY_CLOUD_NAME is required'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => ` - ${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('\n');

  // Throwing (instead of process.exit) keeps serverless functions from being
  // killed silently and surfaces a readable error in the Vercel runtime logs.
  throw new Error(`Invalid environment variables:\n${details}`);
}

const {
  NODE_ENV,
  PORT,
  MONGO_URI,
  CLIENT_URI,
  SERVER_URI,
  CORS_ORIGINS,
  CLERK_WEBHOOK_SECRET,
  CLERK_SECRET_KEY,
  CLERK_PUBLISHABLE_KEY,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME,
} = parsed.data;

const port = Number(PORT);
const serverUri =
  SERVER_URI ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : `http://localhost:${port}`);
const clientUri = CLIENT_URI || 'http://localhost:3000';

export const config = {
  NODE_ENV,
  PORT: port,
  MONGO_URI,
  CLIENT_URI: clientUri,
  SERVER_URI: serverUri,
  CORS_ORIGINS: CORS_ORIGINS || clientUri,
  CLERK_WEBHOOK_SECRET,
  CLERK_SECRET_KEY,
  CLERK_PUBLISHABLE_KEY,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME,
};

export type AppConfig = typeof config;
