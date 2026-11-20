import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { APP_VERSION } from '../src/config/version';

describe('Health Endpoint Integration Test', () => {
  const app = createApp();

  it('IT-HLT-01: GET /api/health returns HTTP 200 with status ok and version', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/json');
    expect(res.body.status).toBe('ok');
    expect(res.body.version).toBe(APP_VERSION);
    expect(res.body.timestamp).toBeDefined();
    expect(new Date(res.body.timestamp).getTime()).not.toBeNaN();
  });

  it('IT-HLT-03: ensures zero secret exposure in health response', async () => {
    const res = await request(app).get('/api/health');

    const bodyString = JSON.stringify(res.body);
    expect(bodyString).not.toContain('LIVEKIT');
    expect(bodyString).not.toContain('secret');
    expect(bodyString).not.toContain('devkey');
  });
});
