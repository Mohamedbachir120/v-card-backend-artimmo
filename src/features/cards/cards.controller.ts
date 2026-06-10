// src/features/cards/cards.controller.ts
import { FastifyReply, FastifyRequest } from 'fastify';
import { CardsService } from './cards.service';
import {
  CreateCardSchema,
  UpdateCardSchema,
  CardIdParamSchema,
  CreateCardDto,
  UpdateCardDto,
} from './cards.schema';
import { ValidationError } from '../../shared/errors/AppError';
import { JwtPayload } from '../../shared/middleware/authenticate';

export class CardsController {
  constructor(private readonly service: CardsService) {}

  getAll = async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const { userId } = request.user as JwtPayload;
    const data = await this.service.getAll(userId);
    reply.send({ success: true, data });
  };

  getOne = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> => {
    const parsed = CardIdParamSchema.safeParse(request.params);
    if (!parsed.success) throw new ValidationError('Invalid ID', parsed.error.flatten().fieldErrors);

    const { userId } = request.user as JwtPayload;
    const data = await this.service.getOne(parsed.data.id, userId);
    reply.send({ success: true, data });
  };

  create = async (
    request: FastifyRequest<{ Body: CreateCardDto }>,
    reply: FastifyReply
  ): Promise<void> => {
    const parsed = CreateCardSchema.safeParse(request.body);
    if (!parsed.success) throw new ValidationError('Validation failed', parsed.error.flatten().fieldErrors);

    const { userId } = request.user as JwtPayload;
    const data = await this.service.create(userId, parsed.data);
    reply.status(201).send({ success: true, data });
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateCardDto }>,
    reply: FastifyReply
  ): Promise<void> => {
    const paramParsed = CardIdParamSchema.safeParse(request.params);
    if (!paramParsed.success) throw new ValidationError('Invalid ID');

    const bodyParsed = UpdateCardSchema.safeParse(request.body);
    if (!bodyParsed.success) throw new ValidationError('Validation failed', bodyParsed.error.flatten().fieldErrors);

    const { userId } = request.user as JwtPayload;
    const data = await this.service.update(paramParsed.data.id, userId, bodyParsed.data);
    reply.send({ success: true, data });
  };

  delete = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> => {
    const parsed = CardIdParamSchema.safeParse(request.params);
    if (!parsed.success) throw new ValidationError('Invalid ID');

    const { userId } = request.user as JwtPayload;
    await this.service.delete(parsed.data.id, userId);
    reply.status(204).send();
  };

  toggle = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> => {
    const parsed = CardIdParamSchema.safeParse(request.params);
    if (!parsed.success) throw new ValidationError('Invalid ID');

    const { userId } = request.user as JwtPayload;
    const data = await this.service.toggle(parsed.data.id, userId);
    reply.send({ success: true, data });
  };

  getQRCode = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> => {
    const parsed = CardIdParamSchema.safeParse(request.params);
    if (!parsed.success) throw new ValidationError('Invalid ID');

    const { userId } = request.user as JwtPayload;
    const qrDataUrl = await this.service.getQRCode(parsed.data.id, userId);
    reply.send({ success: true, data: { qrCode: qrDataUrl } });
  };

  downloadVCard = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<void> => {
    const parsed = CardIdParamSchema.safeParse(request.params);
    if (!parsed.success) throw new ValidationError('Invalid ID');

    const { userId } = request.user as JwtPayload;
    const { content, filename } = await this.service.getVCard(parsed.data.id, userId);

    reply
      .header('Content-Type', 'text/vcard; charset=utf-8')
      .header('Content-Disposition', `attachment; filename="${filename}"`)
      .send(content);
  };
}