import { Router, Request, Response, NextFunction } from 'express';
import { jwtVerify } from 'jose';
import { getEnv } from '../config/env.js';
import { tokenRateLimiter } from '../middleware/rateLimiter.js';
import { agentPlanRequestSchema } from '../schemas/agentSchema.js';
import { AgentPlannerError, planAgentCommand } from '../services/agentPlannerService.js';

export const agentRouter = Router();

async function verifyRoomSessionToken(
  authHeader: string | undefined,
  meetingId: string
): Promise<{ identity: string; room: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  try {
    const env = getEnv();
    const secret = new TextEncoder().encode(env.LIVEKIT_API_SECRET);
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
      clockTolerance: env.TOKEN_TTL_SECONDS,
    });
    const identity = typeof payload.sub === 'string' ? payload.sub : '';
    const video = payload.video as { room?: unknown; roomJoin?: unknown } | undefined;
    const room = typeof video?.room === 'string' ? video.room : '';

    if (!identity || !video?.roomJoin || room !== meetingId) {
      return null;
    }
    return { identity, room };
  } catch {
    return null;
  }
}

agentRouter.post(
  '/plan',
  tokenRateLimiter,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = agentPlanRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid agent plan request',
            details: parsed.error.errors.map((err) => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          },
        });
        return;
      }

      const session = await verifyRoomSessionToken(
        req.headers.authorization,
        parsed.data.context.meetingId
      );

      if (!session) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Valid room authorization token is required for OMEN commands.',
          },
        });
        return;
      }

      const plan = await planAgentCommand(parsed.data);
      res.status(200).json({
        success: true,
        plan,
      });
    } catch (error) {
      if (error instanceof AgentPlannerError) {
        res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
        return;
      }
      next(error);
    }
  }
);

