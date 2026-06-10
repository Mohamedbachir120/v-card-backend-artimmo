// src/shared/middleware/errorHandler.ts
import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError';
import { env } from '../../config/env';

export function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply
): void {
  // Zod validation errors
  if (error instanceof ZodError) {
    reply.status(422).send({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: error.flatten().fieldErrors,
    });
    return;
  }

  // Custom application errors
  if (error instanceof AppError) {
    const body: Record<string, unknown> = {
      success: false,
      code: error.code,
      message: error.message,
    };

    // Attach details if present (ValidationError)
    if ('details' in error && error.details) {
      body.details = error.details;
    }

    reply.status(error.statusCode).send(body);
    return;
  }

  // Fastify validation errors (schema-level)
  const fastifyError = error as FastifyError;
  if (fastifyError.statusCode === 400 && fastifyError.validation) {
    reply.status(400).send({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
      details: fastifyError.validation,
    });
    return;
  }

  // JWT errors from @fastify/jwt
  if (fastifyError.statusCode === 401) {
    reply.status(401).send({
      success: false,
      code: 'UNAUTHORIZED',
      message: error.message,
    });
    return;
  }

  // Generic server error
  console.error('Unhandled error:', error);

  reply.status(500).send({
    success: false,
    code: 'INTERNAL_ERROR',
    message:
      env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : error.message,
    ...(env.NODE_ENV !== 'production' && { stack: error.stack }),
  });
}