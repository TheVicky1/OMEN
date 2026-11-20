import { z } from 'zod';

export const tokenRequestSchema = z
  .object({
    meetingId: z
      .string({ required_error: 'meetingId is required' })
      .uuid('meetingId must be a valid UUID v4'),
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
