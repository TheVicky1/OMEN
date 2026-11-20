import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Handle JSON parse errors from body-parser
  if (err instanceof SyntaxError && 'status' in err && err.status === 400 && 'body' in err) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON payload in request body',
      },
    });
    return;
  }

  // Handle Room Capacity Errors (HTTP 403)
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === 'ROOM_AT_CAPACITY'
  ) {
    res.status(403).json({
      success: false,
      error: {
        code: 'ROOM_AT_CAPACITY',
        message: err instanceof Error ? err.message : 'Meeting room is at full capacity (12 participants maximum).',
      },
    });
    return;
  }

  // Handle LiveKit Service Unavailable Errors (HTTP 503)
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === 'LIVEKIT_UNAVAILABLE'
  ) {
    res.status(503).json({
      success: false,
      error: {
        code: 'LIVEKIT_UNAVAILABLE',
        message: err instanceof Error ? err.message : 'Unable to verify room admission state. Please try again.',
      },
    });
    return;
  }

  const isProduction = process.env.NODE_ENV === 'production';
  const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';

  console.error('[OMEN:Error]', err);

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: isProduction ? 'An unexpected error occurred' : errorMessage,
    },
  });
}
