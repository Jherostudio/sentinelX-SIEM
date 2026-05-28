import { FastifyInstance } from 'fastify';
import { register, login } from '../controllers/auth.controller';

export default async function authRoutes(server: FastifyInstance) {
  server.post('/register', register);
  server.post('/login', login);

  server.get('/me', { preValidation: [server.authenticate] }, async (request, reply) => {
    return reply.send({ user: request.user });
  });
}
