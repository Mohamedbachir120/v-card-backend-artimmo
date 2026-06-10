// src/features/auth/auth.routes.ts
import { FastifyInstance } from 'fastify';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { authenticate } from '../../shared/middleware/authenticate';

export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  const service = new AuthService(fastify);
  const controller = new AuthController(service);

  fastify.post(
    '/register',
    {
      schema: {
        tags: ['Authentication'],
        summary: 'Register a new business owner',
        body: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', minLength: 2 },
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: {
                type: 'object',
                properties: {
                  user: {
                    type: 'object',
                    properties: {
                      id: { type: 'number' },
                      name: { type: 'string' },
                      email: { type: 'string' },
                    },
                  },
                  token: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
    controller.register
  );

  fastify.post(
    '/login',
    {
      schema: {
        tags: ['Authentication'],
        summary: 'Login with email and password',
        body: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
      },
    },
    controller.login
  );

  fastify.get(
    '/me',
    {
      preHandler: [authenticate],
      schema: {
        tags: ['Authentication'],
        summary: 'Get current authenticated user',
        security: [{ bearerAuth: [] }],
      },
    },
    controller.me
  );
}