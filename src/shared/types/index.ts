// src/shared/types/index.ts
import { FastifyReply, FastifyRequest } from 'fastify';

export type Handler<
  Body = unknown,
  Params = unknown,
  Query = unknown,
> = (
  request: FastifyRequest<{ Body: Body; Params: Params; Querystring: Query }>,
  reply: FastifyReply
) => Promise<void>;

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export function paginate<T>(
  items: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResult<T> {
  return {
    data: items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}