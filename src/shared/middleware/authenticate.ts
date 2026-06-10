// src/shared/middleware/authenticate.ts
import { FastifyReply, FastifyRequest } from 'fastify';
import { UnauthorizedError } from '../errors/AppError';
import { prisma } from '../../config/prisma';

export interface JwtPayload {
  userId: number;
  email: string;
}

// Extend FastifyRequest to carry authenticated user
declare module 'fastify' {
  interface FastifyRequest {
    user: JwtPayload;
  }
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    await request.jwtVerify<JwtPayload>();

    // Verify user still exists in DB
    const user = await prisma.user.findUnique({
      where: { id: request.user.userId },
      select: { id: true },
    });

    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      reply.status(401).send({
        success: false,
        code: 'UNAUTHORIZED',
        message: err.message,
      });
      return;
    }
    reply.status(401).send({
      success: false,
      code: 'UNAUTHORIZED',
      message: 'Invalid or expired token',
    });
  }
}