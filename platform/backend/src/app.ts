import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { healthRouter } from './routes/health.js';
import { tokenRouter } from './routes/token.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp(allowedOrigin?: string): Express {
  const app = express();

  // Security Headers
  app.use(helmet());

  // Strict CORS: Only allow configured frontend origin
  const targetOrigin = allowedOrigin || process.env.FRONTEND_URL || 'http://localhost:5173';
  app.use(
    cors({
      origin: (requestOrigin, callback) => {
        // Allow requests with no origin (e.g. curl, server-to-server) or matching origin
        if (!requestOrigin || requestOrigin === targetOrigin) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Request body parsing with 16KB safeguard
  app.use(express.json({ limit: '16kb' }));

  // Routes
  app.use('/api/health', healthRouter);
  app.use('/api/token', tokenRouter);

  // Error handling middleware
  app.use(errorHandler);

  return app;
}
