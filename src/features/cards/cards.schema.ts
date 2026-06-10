// src/features/cards/cards.schema.ts
import { z } from 'zod';

const hexColor = z
  .string()
  .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Must be a valid hex color')
  .optional();

export const CreateCardSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  role: z.string().max(100).optional(),
  company: z.string().max(100).optional(),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().max(30).optional(),
  location: z.string().max(200).optional(),
  accent: hexColor,
  accentLight: hexColor,
  isActive: z.boolean().default(true),
});

export const UpdateCardSchema = CreateCardSchema.partial();

export const CardIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const CardUuidParamSchema = z.object({
  uuid: z.string().uuid(),
});

export type CreateCardDto = z.infer<typeof CreateCardSchema>;
export type UpdateCardDto = z.infer<typeof UpdateCardSchema>;
export type CardIdParam = z.infer<typeof CardIdParamSchema>;
export type CardUuidParam = z.infer<typeof CardUuidParamSchema>;