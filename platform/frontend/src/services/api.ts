import type { HealthResponse, TokenResponse, ApiErrorPayload } from '../types/api.js';

export class ApiError extends Error {
  public code: string;
  public status: number;
  public details?: unknown;

  constructor(message: string, status: number, code: string = 'API_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Base URL configuration:
 * Defaults to relative paths ('') so the Vite dev server proxy routes `/api` to `localhost:3001`.
 * In production, if frontend and backend are hosted on separate domains, VITE_API_URL can be set.
 */
const BASE_URL = (import.meta.env?.VITE_API_URL as string) || '';

export async function checkHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${BASE_URL}/api/health`, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new ApiError(`Health check failed with status ${response.status}`, response.status);
  }

  return response.json() as Promise<HealthResponse>;
}

export async function requestMeetingToken(
  meetingId: string,
  participantName: string,
  signal?: AbortSignal
): Promise<TokenResponse> {
  const response = await fetch(`${BASE_URL}/api/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({ meetingId, participantName }),
    signal,
  });

  if (!response.ok) {
    let errorPayload: ApiErrorPayload | null = null;
    try {
      errorPayload = (await response.json()) as ApiErrorPayload;
    } catch {
      // Body not JSON
    }

    const code = errorPayload?.error?.code || (response.status === 429 ? 'RATE_LIMIT_EXCEEDED' : 'API_ERROR');
    const message = errorPayload?.error?.message || `Request failed with status ${response.status}`;
    const details = errorPayload?.error?.details;

    throw new ApiError(message, response.status, code, details);
  }

  return response.json() as Promise<TokenResponse>;
}

export interface AgentPlanApiRequest {
  commandId: string;
  instruction: string;
  context: {
    meetingId: string;
    participants: Array<{ identity: string; name: string }>;
    activeVisualEffects: string[];
    activeSounds: string[];
    lastSoundId?: string | null;
    lastReaction?: string | null;
    horrorEnabled: boolean;
    availableSounds: Array<{
      id: string;
      name: string;
      category: string;
      description: string;
    }>;
    history: Array<{ role: 'user' | 'assistant'; text: string }>;
  };
}

export interface AgentPlanApiResponse {
  success: boolean;
  plan: {
    commandId: string;
    reply: string;
    needsClarification: boolean;
    requiresConfirmation: boolean;
    model: string;
    steps: Array<{
      stepId: string;
      toolName: string;
      args: Record<string, unknown>;
      delayMs?: number;
      parallelGroup?: string;
    }>;
  };
}

export async function requestAgentPlan(
  payload: AgentPlanApiRequest,
  roomToken: string,
  signal?: AbortSignal
): Promise<AgentPlanApiResponse> {
  const response = await fetch(`${BASE_URL}/api/agent/plan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${roomToken}`,
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    let errorData: ApiErrorPayload | null = null;
    try {
      errorData = (await response.json()) as ApiErrorPayload;
    } catch {
      // ignore non-json error body
    }

    throw new ApiError(
      errorData?.error?.message || `Agent request failed with status ${response.status}`,
      response.status,
      errorData?.error?.code || 'AGENT_API_ERROR',
      errorData?.error?.details
    );
  }

  return response.json() as Promise<AgentPlanApiResponse>;
}
