import { Router, Request, Response, NextFunction } from 'express';
import { tokenRequestSchema } from '../schemas/tokenSchema.js';
import { createMeetingToken } from '../services/tokenService.js';
import { RoomAtCapacityError, LiveKitUnavailableError } from '../services/roomService.js';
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

      const { meetingId, participantName, participantIdentity } = validationResult.data;
      const result = await createMeetingToken(meetingId, participantName, participantIdentity);

      res.status(200).json({
        success: true,
        token: result.token,
        identity: result.identity,
        room: result.room,
        expiresIn: result.expiresIn,
        wsUrl: result.wsUrl,
      });
    } catch (error) {
      if (
        error instanceof RoomAtCapacityError ||
        (typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === 'ROOM_AT_CAPACITY')
      ) {
        res.status(403).json({
          success: false,
          error: {
            code: 'ROOM_AT_CAPACITY',
            message: error instanceof Error ? error.message : 'Meeting room is at full capacity (12 participants maximum).',
          },
        });
        return;
      }
      if (
        error instanceof LiveKitUnavailableError ||
        (typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === 'LIVEKIT_UNAVAILABLE')
      ) {
        res.status(503).json({
          success: false,
          error: {
            code: 'LIVEKIT_UNAVAILABLE',
            message: error instanceof Error ? error.message : 'Unable to verify room admission state. Please try again.',
          },
        });
        return;
      }
      next(error);
    }
  }
);
