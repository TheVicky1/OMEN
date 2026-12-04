import { config } from 'dotenv';
import { z } from 'zod';

// Load .env file
config();

export const envSchema = z.object({
  PORT: z
    .string()
    .default('3001')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive().max(65535)),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  FRONTEND_URL: z
    .string()
    .default('http://localhost:5173')
    .refine(
      (val) =>
        val
          .split(',')
          .map((u) => u.trim())
          .filter(Boolean)
          .every((u) => z.string().url().safeParse(u).success),
      'FRONTEND_URL must contain valid URL(s)'
    ),
  LIVEKIT_URL: z
    .string({ required_error: 'LIVEKIT_URL is required' })
    .regex(/^(wss?:\/\/)/, 'LIVEKIT_URL must start with ws:// or wss://'),
  LIVEKIT_API_KEY: z
    .string({ required_error: 'LIVEKIT_API_KEY is required' })
    .min(1, 'LIVEKIT_API_KEY cannot be empty'),
  LIVEKIT_API_SECRET: z
    .string({ required_error: 'LIVEKIT_API_SECRET is required' })
    .min(1, 'LIVEKIT_API_SECRET cannot be empty'),
  TOKEN_TTL_SECONDS: z
    .string()
    .default('7200')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive()),
  GEMINI_API_KEY: z.string().trim().min(1).optional(),
  OMEN_AGENT_MODEL: z.string().trim().min(1).default('gemini-3.5-flash-lite'),
  OMEN_AGENT_TIMEOUT_MS: z
    .string()
    .default('18000')
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive().max(30000)),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(rawEnv: Record<string, unknown> = process.env): EnvConfig {
  const result = envSchema.safeParse(rawEnv);
  if (!result.success) {
    const errorDetails = result.error.errors
      .map((err) => `  - ${err.path.join('.')}: ${err.message}`)
      .join('\n');
    console.error('[OMEN:Config] FATAL: Invalid environment configuration:\n' + errorDetails);
    throw new Error('Invalid environment configuration');
  }
  return result.data;
}

// Lazy or default validated env instance
let cachedEnv: EnvConfig | null = null;
export const getEnv = (): EnvConfig => {
  if (process.env.NODE_ENV === 'test') {
    return validateEnv(process.env);
  }
  if (!cachedEnv) {
    cachedEnv = validateEnv(process.env);
  }
  return cachedEnv;
};

export const resetEnvCache = (): void => {
  cachedEnv = null;
};
