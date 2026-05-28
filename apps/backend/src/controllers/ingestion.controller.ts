import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { verifyHmac } from '../utils/hmac';

const LogPayloadSchema = z.object({
  sourceIp: z.string(),
  method: z.string().optional(),
  path: z.string().optional(),
  payload: z.any().optional(),
  headers: z.any().optional(),
});

export const ingestLog = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const signature = request.headers['x-hmac-signature'] as string;
    if (!signature) {
      return reply.status(401).send({ error: 'Missing HMAC signature' });
    }

    const secret = process.env.API_HMAC_SECRET || 'honeypot-hmac-secret-change-in-production';
    
    // Validate HMAC before parsing details
    if (!verifyHmac(request.body, signature, secret)) {
      request.server.log.warn(`Invalid HMAC from IP: ${request.ip}`);
      return reply.status(401).send({ error: 'Invalid HMAC signature' });
    }

    const data = LogPayloadSchema.parse(request.body);

    const log = await request.server.prisma.log.create({
      data: {
        sourceIp: data.sourceIp,
        method: data.method,
        path: data.path,
        payload: data.payload ? JSON.stringify(data.payload) : null,
        headers: data.headers ? JSON.stringify(data.headers) : null,
        signature
      }
    });

    // Simple Threat Engine integration: generate Event if criteria matches
    // In future this will go to a background worker or advanced service
    let severity = 'LOW';
    if (data.path?.includes('admin') || data.path?.includes('login')) severity = 'MEDIUM';
    if (data.payload && JSON.stringify(data.payload).includes('UNION SELECT')) severity = 'CRITICAL';

    const event = await request.server.prisma.event.create({
      data: {
        logId: log.id,
        category: 'HONEYPOT_HIT',
        severity
      }
    });

    // Simple Alert generation
    if (severity === 'CRITICAL' || severity === 'HIGH') {
      await request.server.prisma.alert.create({
        data: {
          eventId: event.id
        }
      });
    }

    // Broadcast via WebSockets
    request.server.broadcast({
      type: 'NEW_ALERT',
      data: {
        time: event?.createdAt ? event.createdAt.toLocaleTimeString() : new Date().toLocaleTimeString(),
        ip: log.sourceIp,
        type: event.category,
        severity: event.severity,
        target: log.path || 'UNKNOWN'
      }
    });

    return reply.status(201).send({ status: 'Log ingested successfully', id: log.id });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: 'Validation Error', details: error.issues });
    }
    request.server.log.error(error);
    return reply.status(500).send({ error: 'Internal Server Error' });
  }
};
