import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { healthRouter } from './routes/health.js';
import { tokenRouter } from './routes/token.js';
import { agentRouter } from './routes/agent.js';
import { errorHandler } from './middleware/errorHandler.js';
import { APP_VERSION } from './config/version.js';

export function createApp(allowedOrigin?: string): Express {
  const app = express();
  app.set('trust proxy', 1);

  // Security Headers (allow inline styling for the root developer status page)
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
        },
      },
    })
  );

  // Strict CORS: Allow configured frontend origins (with automatic support for local dev ports)
  const allowedOrigins = allowedOrigin
    ? [allowedOrigin]
    : Array.from(
        new Set([
          'http://localhost:5173',
          'http://localhost:5174',
          'http://127.0.0.1:5173',
          'http://127.0.0.1:5174',
          ...(process.env.FRONTEND_URL
            ? process.env.FRONTEND_URL.split(',').map((o) => o.trim()).filter(Boolean)
            : []),
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ])
      );

  app.use(
    cors({
      origin: (requestOrigin, callback) => {
        // Allow requests with no origin (e.g. curl, server-to-server) or matching origin
        if (!requestOrigin || allowedOrigins.includes(requestOrigin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Request body parsing with 16KB safeguard
  app.use(express.json({ limit: '16kb' }));

  // Root endpoint: Developer-friendly status page and API discovery
  app.get('/', (req, res) => {
    if (req.accepts('html')) {
      res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OMEN Backend API</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f1117; color: #e2e8f0; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; box-sizing: border-box; }
    .card { background: #1a1e29; border: 1px solid #2d3748; border-radius: 16px; padding: 36px; max-width: 520px; width: 100%; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
    .badge { display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 9999px; font-size: 13px; font-weight: 600; background: rgba(34, 197, 94, 0.15); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.3); margin-bottom: 20px; }
    .badge::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #22c55e; display: inline-block; }
    h1 { margin: 0 0 8px 0; font-size: 22px; font-weight: 700; color: #f8fafc; }
    p { margin: 0 0 24px 0; font-size: 14px; color: #94a3b8; line-height: 1.5; }
    .endpoints { background: #11141d; border-radius: 10px; padding: 14px 18px; border: 1px solid #222938; margin-bottom: 24px; }
    .endpoint { display: flex; justify-content: space-between; align-items: center; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13px; padding: 8px 0; border-bottom: 1px solid #1e2535; }
    .endpoint:last-child { border-bottom: none; }
    .method { font-weight: 700; color: #38bdf8; }
    .path { color: #f1f5f9; text-decoration: none; }
    .path:hover { text-decoration: underline; color: #38bdf8; }
    .links { display: flex; gap: 12px; align-items: center; }
    .btn { display: inline-block; background: #f97316; color: #ffffff !important; padding: 10px 18px; border-radius: 8px; font-weight: 600; text-decoration: none; font-size: 14px; }
    .btn:hover { background: #ea580c; }
    .secondary-link { color: #94a3b8; text-decoration: none; font-size: 14px; font-weight: 500; }
    .secondary-link:hover { color: #f8fafc; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">OMEN Backend API &bull; v${APP_VERSION} Online</div>
    <h1>OMEN Platform Backend</h1>
    <p>LiveKit WebRTC token service and room coordinator are operational.</p>
    <div class="endpoints">
      <div class="endpoint"><span class="method">GET</span> <a href="/api/health" class="path">/api/health</a></div>
      <div class="endpoint"><span class="method">POST</span> <span class="path" style="color: #94a3b8;">/api/token</span></div>
    </div>
    <div class="links">
      <a href="/api/health" class="btn">View Health JSON</a>
      <a href="${allowedOrigins.find((o) => !o.includes('127.0.0.1')) || 'http://localhost:5173'}" class="secondary-link">Go to Platform UI &rarr;</a>
    </div>
  </div>
</body>
</html>`);
      return;
    }

    res.status(200).json({
      name: 'OMEN Platform Backend API',
      status: 'ok',
      version: APP_VERSION,
      endpoints: {
        health: '/api/health',
        token: '/api/token',
        agent: '/api/agent/plan',
      },
    });
  });

  // Routes
  app.use('/api/health', healthRouter);
  app.use('/api/token', tokenRouter);
  app.use('/api/agent', agentRouter);

  // Error handling middleware
  app.use(errorHandler);

  return app;
}

