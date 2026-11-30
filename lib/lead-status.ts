import type { LeadStatus } from "@prisma/client";

export const LEAD_STATUS_VALUES = [
  "NEW",
  "CLARIFYING",
  "OFFERED",
  "ANSWERED",
  "CLOSED",
] as const;

export const LEAD_STATUS_LABELS = {
  NEW: "Новая заявка",
  CLARIFYING: "Уточняем дорогу и время",
  OFFERED: "Предложили варианты",
  ANSWERED: "Родитель ответил",
  CLOSED: "Закрыли или отказались",
} satisfies Record<LeadStatus, string>;

export function leadStatusLabel(status: LeadStatus): string {
  return LEAD_STATUS_LABELS[status];
}
