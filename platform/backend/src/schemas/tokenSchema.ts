import { z } from 'zod';

const SHORT_CODE_REGEX = /^(?:[a-z]{2}-[a-z]{2}|[a-z0-9]{3}-[a-z0-9]{3}-[a-z0-9]{3})$/i;
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const tokenRequestSchema = z
  .object({
    meetingId: z
      .string({ required_error: 'meetingId is required' })
      .refine(
        (val) => SHORT_CODE_REGEX.test(val.trim()) || UUID_V4_REGEX.test(val.trim()),
        'meetingId must be a valid meeting code (xx-xx) or valid UUID v4',
      ),
    participantName: z
      .string({ required_error: 'participantName is required' })
      .trim()
      .min(1, 'participantName cannot be empty')
      .max(32, 'participantName cannot exceed 32 characters'),
    participantIdentity: z
      .string()
      .trim()
      .min(1, 'participantIdentity cannot be empty')
      .max(64, 'participantIdentity cannot exceed 64 characters')
      .optional(),
  })
  .strict(); // Rejects unexpected / unauthorized parameters

export type TokenRequest = z.infer<typeof tokenRequestSchema>;
