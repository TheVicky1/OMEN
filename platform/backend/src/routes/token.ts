import { Router, Request, Response, NextFunction } from 'express';
import { tokenRequestSchema } from '../schemas/tokenSchema.js';
import { createMeetingToken } from '../services/tokenService.js';
import { tokenRateLimiter } from '../middleware/rateLimiter.js';

export const tokenRouter = Router();

// Rate limiter applies strictly to POST /api/token
tokenRouter.post(
  '/',
  tokenRateLimiter,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validationResult = tokenRequestSchema.safeParse(req.body);

      if (!validationResult.success) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request parameters',
            details: validationResult.error.errors.map((err) => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          },
        });
        return;
      }

      const { meetingId, participantName } = validationResult.data;
      const result = await createMeetingToken(meetingId, participantName);

      res.status(200).json({
        success: true,
        token: result.token,
        identity: result.identity,
        room: result.room,
        expiresIn: result.expiresIn,
        wsUrl: result.wsUrl,
      });
    } catch (error) {
      next(error);
    }
  }
);
