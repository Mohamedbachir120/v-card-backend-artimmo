// src/features/cards/cards.routes.ts
import { FastifyInstance } from 'fastify';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { authenticate } from '../../shared/middleware/authenticate';

export async function cardsRoutes(fastify: FastifyInstance): Promise<void> {
  const service = new CardsService();
  const controller = new CardsController(service);

  // All routes require authentication
  fastify.addHook('preHandler', authenticate);

  const cardSchema = {
    type: 'object',
    properties: {
      id: { type: 'number' },
      uuid: { type: 'string' },
      name: { type: 'string' },
      role: { type: 'string', nullable: true },
      company: { type: 'string', nullable: true },
      website: { type: 'string', nullable: true },
      email: { type: 'string', nullable: true },
      phone: { type: 'string', nullable: true },
      location: { type: 'string', nullable: true },
      accent: { type: 'string' },
      accentLight: { type: 'string' },
      isActive: { type: 'boolean' },
      publicUrl: { type: 'string' },
      qrUrl: { type: 'string' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  };

  fastify.get(
    '/',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Get all cards for the authenticated user',
        security: [{ bearerAuth: [] }],
      },
    },
    controller.getAll
  );

  fastify.get(
    '/:id',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Get a single card by ID',
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'number' } },
          required: ['id'],
        },
      },
    },
    controller.getOne
  );

  fastify.post(
    '/',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Create a new card',
        security: [{ bearerAuth: [] }],
        body: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string' },
            role: { type: 'string' },
            company: { type: 'string' },
            website: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            location: { type: 'string' },
            accent: { type: 'string' },
            accentLight: { type: 'string' },
            isActive: { type: 'boolean' },
          },
        },
      },
    },
    controller.create
  );

  fastify.put(
    '/:id',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Update a card (full replace)',
        security: [{ bearerAuth: [] }],
      },
    },
    controller.update
  );

  fastify.delete(
    '/:id',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Delete a card',
        security: [{ bearerAuth: [] }],
      },
    },
    controller.delete
  );

  fastify.patch(
    '/:id/toggle',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Toggle card active status',
        security: [{ bearerAuth: [] }],
      },
    },
    controller.toggle
  );

  fastify.get(
    '/:id/qr',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Get QR code data URL for a card',
        security: [{ bearerAuth: [] }],
      },
    },
    controller.getQRCode
  );

  fastify.get(
    '/:id/vcard',
    {
      schema: {
        tags: ['Cards'],
        summary: 'Download .vcf contact file for a card',
        security: [{ bearerAuth: [] }],
      },
    },
    controller.downloadVCard
  );
}