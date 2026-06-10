// src/shared/utils/vcard.ts
import { Card } from '@prisma/client';

/**
 * Generates a vCard 3.0 (.vcf) string from a Card entity.
 * RFC 2426 compliant.
 */
export function generateVCard(card: Card): string {
  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0'];

  // Full name
  lines.push(`FN:${escapeVCardValue(card.name)}`);
  // Structured name (family;given;additional;prefix;suffix)
  const nameParts = card.name.split(' ');
  const given = nameParts[0] ?? '';
  const family = nameParts.slice(1).join(' ');
  lines.push(`N:${escapeVCardValue(family)};${escapeVCardValue(given)};;;`);

  if (card.role || card.company) {
    if (card.role) lines.push(`TITLE:${escapeVCardValue(card.role)}`);
    if (card.company) lines.push(`ORG:${escapeVCardValue(card.company)}`);
  }

  if (card.email) {
    lines.push(`EMAIL;TYPE=INTERNET:${card.email}`);
  }

  if (card.phone) {
    lines.push(`TEL;TYPE=CELL:${card.phone}`);
  }

  if (card.website) {
    lines.push(`URL:${card.website}`);
  }

  if (card.location) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCardValue(card.location)};;;;`);
  }

  lines.push(`REV:${card.updatedAt.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`);
  lines.push('END:VCARD');

  return lines.join('\r\n');
}

function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n');
}