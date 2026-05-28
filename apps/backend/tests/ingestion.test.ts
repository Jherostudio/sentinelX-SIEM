import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Fastify from 'fastify';
import crypto from 'crypto';
import ingestionRoutes from '../src/routes/ingestion.routes';

const buildServer = () => {
  const server = Fastify();
  // Mock Prisma and Broadcast
  server.decorate('prisma', {
    log: { create: async (data: any) => ({ id: 'mock-id', ...data.data }) },
    event: { create: async (data: any) => ({ id: 'mock-event', createdAt: new Date(), ...data.data }) },
    alert: { create: async (data: any) => ({ id: 'mock-alert', ...data.data }) }
  });
  server.decorate('broadcast', () => {});
  
  server.register(ingestionRoutes, { prefix: '/api' });
  return server;
};

describe('Ingestion API', () => {
  let server: any;

  beforeAll(async () => {
    process.env.API_HMAC_SECRET = 'test-secret';
    server = buildServer();
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
  });

  it('should reject requests without HMAC signature', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/events',
      payload: { sourceIp: '1.2.3.4' }
    });
    
    expect(response.statusCode).toBe(401);
    expect(JSON.parse(response.payload).error).toBe('Missing HMAC signature');
  });

  it('should reject invalid HMAC signature', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/events',
      headers: { 'x-hmac-signature': 'invalid-sig' },
      payload: { sourceIp: '1.2.3.4' }
    });
    
    expect(response.statusCode).toBe(401);
    expect(JSON.parse(response.payload).error).toBe('Invalid HMAC signature');
  });

  it('should ingest valid payload with correct HMAC', async () => {
    const payload = { sourceIp: '1.2.3.4', path: '/admin' };
    const payloadString = JSON.stringify(payload);
    const signature = crypto.createHmac('sha256', 'test-secret').update(payloadString).digest('hex');

    const response = await server.inject({
      method: 'POST',
      url: '/api/events',
      headers: { 
        'x-hmac-signature': signature,
        'content-type': 'application/json'
      },
      payload: payloadString
    });
    
    if (response.statusCode !== 201) {
      console.log('Error payload:', response.payload);
    }
    expect(response.statusCode).toBe(201);
    expect(JSON.parse(response.payload).status).toBe('Log ingested successfully');
  });
});
