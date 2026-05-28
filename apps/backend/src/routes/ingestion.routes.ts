import { FastifyInstance } from 'fastify';
import { ingestLog } from '../controllers/ingestion.controller';

export default async function ingestionRoutes(server: FastifyInstance) {
  server.post('/events', ingestLog);
}
