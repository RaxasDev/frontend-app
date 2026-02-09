import { z } from 'zod';

/**
 * Schema de validacao para resposta NPS.
 */
export const npsSchema = z.object({
  score: z.number().min(0, 'Score deve ser no minimo 0').max(10, 'Score deve ser no maximo 10'),
  description: z.string().max(2000, 'Maximo 2000 caracteres').optional().or(z.literal('')),
});

export type NpsFormData = z.infer<typeof npsSchema>;

/**
 * Schema de validacao para bug report.
 */
export const bugReportSchema = z.object({
  title: z.string().min(1, 'Titulo e obrigatorio').max(200, 'Maximo 200 caracteres'),
  description: z.string().min(1, 'Descricao e obrigatoria').max(5000, 'Maximo 5000 caracteres'),
});

export type BugReportFormData = z.infer<typeof bugReportSchema>;
