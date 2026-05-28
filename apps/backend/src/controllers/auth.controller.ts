import { FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['USER', 'ADMIN']).optional()
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export const register = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const data = RegisterSchema.parse(request.body);
    
    // Check existing
    const existing = await request.server.prisma.user.findUnique({
      where: { email: data.email }
    });

    if (existing) {
      return reply.status(400).send({ error: 'Email already exists' });
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await request.server.prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        role: data.role || 'USER'
      }
    });

    return reply.status(201).send({
      message: 'User created successfully',
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: 'Validation Error', details: error.issues });
    }
    request.server.log.error(error);
    return reply.status(500).send({ error: 'Internal Server Error' });
  }
};

export const login = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const data = LoginSchema.parse(request.body);

    const user = await request.server.prisma.user.findUnique({
      where: { email: data.email }
    });

    if (!user) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      // Audit log failed attempt
      await request.server.prisma.auditLog.create({
        data: { action: 'FAILED_LOGIN', ipAddress: request.ip }
      });
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const token = request.server.jwt.sign({ id: user.id, email: user.email, role: user.role });

    // Audit log successful attempt
    await request.server.prisma.auditLog.create({
      data: { userId: user.id, action: 'LOGIN', ipAddress: request.ip }
    });

    return reply.send({
      token,
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: 'Validation Error', details: error.issues });
    }
    request.server.log.error(error);
    return reply.status(500).send({ error: 'Internal Server Error' });
  }
};
