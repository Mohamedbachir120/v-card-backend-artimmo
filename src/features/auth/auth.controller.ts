// src/features/auth/auth.controller.ts
import { FastifyReply, FastifyRequest } from 'fastify';
import { AuthService } from './auth.service';
import { RegisterSchema, LoginSchema, RegisterDto, LoginDto } from './auth.schema';
import { ValidationError } from '../../shared/errors/AppError';
import { JwtPayload } from '../../shared/middleware/authenticate';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  register = async (
    request: FastifyRequest<{ Body: RegisterDto }>,
    reply: FastifyReply
  ): Promise<void> => {
    const result = RegisterSchema.safeParse(request.body);
    if (!result.success) {
      throw new ValidationError('Validation failed', result.error.flatten().fieldErrors);
    }

    const data = await this.service.register(result.data);
    reply.status(201).send({ success: true, data });
  };

  login = async (
    request: FastifyRequest<{ Body: LoginDto }>,
    reply: FastifyReply
  ): Promise<void> => {
    const result = LoginSchema.safeParse(request.body);
    if (!result.success) {
      throw new ValidationError('Validation failed', result.error.flatten().fieldErrors);
    }

    const data = await this.service.login(result.data);
    reply.send({ success: true, data });
  };

  me = async (
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> => {
    const { userId } = request.user as JwtPayload;
    const data = await this.service.getProfile(userId);
    reply.send({ success: true, data });
  };
}