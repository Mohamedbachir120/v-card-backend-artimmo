// src/features/cards/cards.repository.ts
import { Card, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { CreateCardDto, UpdateCardDto } from './cards.schema';

export class CardsRepository {
  async findAll(userId: number): Promise<Card[]> {
    return prisma.card.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: number, userId: number): Promise<Card | null> {
    return prisma.card.findFirst({ where: { id, userId } });
  }

  async findByUuid(uuid: string): Promise<Card | null> {
    return prisma.card.findUnique({ where: { uuid } });
  }

  async create(userId: number, dto: CreateCardDto): Promise<Card> {
    return prisma.card.create({
      data: {
        ...dto,
        userId,
        website: dto.website || null,
        email: dto.email || null,
      },
    });
  }

  async update(id: number, userId: number, dto: UpdateCardDto): Promise<Card> {
    return prisma.card.update({
      where: { id },
      data: {
        ...dto,
        website: dto.website === '' ? null : dto.website,
        email: dto.email === '' ? null : dto.email,
      },
    });
  }

  async delete(id: number, userId: number): Promise<void> {
    await prisma.card.delete({ where: { id } });
  }

  async toggleActive(id: number, userId: number): Promise<Card> {
    const card = await prisma.card.findFirst({ where: { id, userId } });
    if (!card) throw new Error('Card not found');
    return prisma.card.update({
      where: { id },
      data: { isActive: !card.isActive },
    });
  }

  async countByUser(userId: number): Promise<number> {
    return prisma.card.count({ where: { userId } });
  }
}