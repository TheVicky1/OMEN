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

  // Restrict CORS
  const origin = allowedOrigin || process.env.FRONTEND_URL || 'http://localhost:5173';
  app.use(
    cors({
      origin,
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
