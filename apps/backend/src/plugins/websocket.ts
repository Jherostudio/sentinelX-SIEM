import fp from 'fastify-plugin';
import { FastifyPluginAsync } from 'fastify';
import fastifyWebsocket from '@fastify/websocket';

declare module 'fastify' {
  interface FastifyInstance {
    broadcast: (message: any) => void;
  }
}

const websocketPlugin: FastifyPluginAsync = fp(async (server, options) => {
  await server.register(fastifyWebsocket, {
    options: { maxPayload: 1048576 }
  });

  server.decorate('broadcast', function (message: any) {
    const payload = JSON.stringify(message);
    server.websocketServer.clients.forEach((client: any) => {
      if (client.readyState === 1) {
        client.send(payload);
      }
    });
  });

  server.register(async function (fastify) {
    fastify.get('/ws', { websocket: true }, (connection, req) => {
      fastify.log.info('Client connected to WebSocket');
      
      connection.on('message', (message: any) => {
        // Handle incoming messages from clients if needed
      });
      
      connection.on('close', () => {
        fastify.log.info('Client disconnected from WebSocket');
      });
    });
  });
});

export default websocketPlugin;
