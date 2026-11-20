export interface HealthResponse {
  status: string;
  timestamp: string;
  version: string;
}

export interface TokenResponse {
  success: boolean;
  token: string;
  identity: string;
  room: string;
  expiresIn: number;
  wsUrl: string;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorPayload {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}
