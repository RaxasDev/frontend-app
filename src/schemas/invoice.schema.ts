import { z } from 'zod';

/**
 * Schema para cancelamento de NF-e.
 */
export const cancelInvoiceSchema = z.object({
  justification: z
    .string()
    .min(15, 'A justificativa deve ter no mínimo 15 caracteres')
    .max(255, 'A justificativa deve ter no máximo 255 caracteres'),
});

export type CancelInvoiceFormData = z.infer<typeof cancelInvoiceSchema>;

/**
 * Schema para carta de correção (CC-e).
 */
export const correctionLetterSchema = z.object({
  correctionText: z
    .string()
    .min(15, 'O texto de correção deve ter no mínimo 15 caracteres')
    .max(1000, 'O texto de correção deve ter no máximo 1000 caracteres'),
});

export type CorrectionLetterFormData = z.infer<typeof correctionLetterSchema>;

/**
 * Schema de validação para inutilização de numeração.
 */
export const voidNumberRangeSchema = z.object({
  series: z.coerce.number().min(1, 'A série deve ser maior que 0').max(999, 'A série deve ser no máximo 999'),
  startNumber: z.coerce.number().min(1, 'O número inicial deve ser maior que 0'),
  endNumber: z.coerce.number().min(1, 'O número final deve ser maior que 0'),
  justification: z
    .string()
    .min(15, 'A justificativa deve ter no mínimo 15 caracteres')
    .max(255, 'A justificativa deve ter no máximo 255 caracteres'),
}).refine((data) => data.endNumber >= data.startNumber, {
  message: 'O número final deve ser maior ou igual ao número inicial',
  path: ['endNumber'],
});

export type VoidNumberRangeFormData = z.infer<typeof voidNumberRangeSchema>;
