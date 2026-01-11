import { z } from 'zod';

/**
 * Schema de validação para o formulário de login.
 * Valida email e senha do usuário.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email inválido'),
  password: z
    .string()
    .min(1, 'Senha é obrigatória')
    .min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

/**
 * Tipo inferido do schema de login.
 */
export type LoginFormData = z.infer<typeof loginSchema>;
