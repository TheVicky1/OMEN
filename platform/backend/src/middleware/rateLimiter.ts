import rateLimit from 'express-rate-limit';

export const tokenRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: process.env.RATE_LIMIT_MAX ? parseInt(process.env.RATE_LIMIT_MAX, 10) : 5, // Configurable limit (default 5 for test compliance)
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many token requests. Please wait a moment.',
    },
  },
});
