import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { clerkMiddleware } from '@clerk/express';
import router from './app/routes';
import errorHandler from './app/middlewares/errorHandler';
import notFoundHandler from './app/middlewares/notFoundHandler';
import dbConnection from './config/db';
import { config } from './config/env';

const app = express();

app.disable('x-powered-by');
// Required on Vercel (and other reverse proxies) for correct client IPs and
// for express-rate-limit to work properly.
app.set('trust proxy', 1);

const allowedOrigins = (config.CORS_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin/server-to-server requests (no Origin header).
      if (!origin) {
        return callback(null, true);
      }

      const normalized = origin.replace(/\/$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  })
);

app.use(morgan(config.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  express.json({
    limit: '10mb',
    // Keep the raw body so webhook signatures (Clerk/Svix) can be verified.
    verify: (req, _res, buf) => {
      (req as Request & { rawBody?: Buffer }).rawBody = buf;
    },
  })
);

// Health check – does not touch MongoDB, useful for uptime checks on Vercel.
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use(
  clerkMiddleware({
    publishableKey: config.CLERK_PUBLISHABLE_KEY,
    secretKey: config.CLERK_SECRET_KEY,
  })
);

app.get('/', (_req, res) => {
  res.json({
    message: 'Welcome to the API',
    status: 'success',
    data: {
      name: 'API',
      version: '1.0.0',
      description: 'A simple Backend API with TypeScript and Express',
    },
  });
});

/**
 * Ensures MongoDB is connected before the first database-backed request.
 * On a cold start the promise is created once and reused by every request.
 */
const ensureDbConnected = async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await dbConnection();
    next();
  } catch (error) {
    next(error);
  }
};

app.use('/api/v1', ensureDbConnected, router);

// Catch-all route for handling 404 Not Found
app.use(notFoundHandler);

// Error Handling Middleware
app.use(errorHandler);

export default app;
