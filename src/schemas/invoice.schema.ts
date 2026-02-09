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
