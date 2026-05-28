import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import prismaPlugin from './plugins/prisma';
import authPlugin from './plugins/auth';
import websocketPlugin from './plugins/websocket';
import authRoutes from './routes/auth.routes';
import ingestionRoutes from './routes/ingestion.routes';

const server = Fastify({ logger: true });

async function start() {
  await server.register(cors);
  await server.register(helmet);
  await server.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute'
  });

  // Register internal plugins
  await server.register(prismaPlugin);
  await server.register(authPlugin);
  await server.register(websocketPlugin);

  // Register routes
  await server.register(authRoutes, { prefix: '/api/auth' });
  await server.register(ingestionRoutes, { prefix: '/api' });

  server.get('/health', async () => {
    return { status: 'ok', service: 'SentinelX SIEM' };
  });

  try {
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
    await server.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on port ${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

start();
