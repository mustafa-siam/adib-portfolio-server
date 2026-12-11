import http from 'http';
import app from './app';
import dbConnection from './config/db';
import { config } from './config/env';

/**
 * Vercel imports this file as a serverless function and only needs the
 * exported Express app. A long-running HTTP server must not be started there.
 */
const startServer = async () => {
  try {
    await dbConnection();

    http.createServer(app).listen(config.PORT, () => {
      console.log(`Server is running at ${config.SERVER_URI}`);
    });
  } catch (error) {
    console.error('Failed to start the server due to a DB connection error', error);
    process.exit(1);
  }
};

if (require.main === module && !process.env.VERCEL) {
  startServer();
}

export default app;
