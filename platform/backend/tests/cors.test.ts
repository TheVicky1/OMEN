import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

describe('CORS Production Configuration & Origin Validation', () => {
  const allowedProductionOrigin = 'https://omen.video';
  const app = createApp(allowedProductionOrigin);

  it('allows requests with matching Origin header in production deployment', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', allowedProductionOrigin);

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe(allowedProductionOrigin);
  });

  it('does not reflect unauthorized origins', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://malicious-site.com');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

