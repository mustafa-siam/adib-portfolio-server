import http from 'http';
import app from './app';
import dbConnection from './config/db';
import { config } from './config/env';

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);

let dbConnected = false;

export const ensureDbConnected = async () => {
  if (dbConnected) return;
  await dbConnection();
  dbConnected = true;
};

if (!process.env.VERCEL) {
  const startServer = async () => {
    try {
      await ensureDbConnected();
      server.listen(PORT, () => {
        console.log(`Server is running at ${config.SERVER_URI}`);
      });
    } catch (error) {
      console.error('Failed to start the server due to a DB connection error', error);
      process.exit(1);
    }
  };

  startServer();
} else {
  ensureDbConnected().catch((err) => {
    console.error('MongoDB connection error on Vercel:', err);
  });
}

export default app;
