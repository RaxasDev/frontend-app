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

/**
 * Regex de senha forte (idêntica à validação do backend).
 * Mínimo 5 caracteres com pelo menos uma maiúscula, minúscula, número e
 * caractere especial dentre @$!%*?&.
 */
const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{5,}$/;

/**
 * Schema do formulário de "Esqueci minha senha".
 */
export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres'),
});

/**
 * Tipo inferido do schema de esqueci minha senha.
 */
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

/**
 * Schema do formulário de redefinição de senha.
 * Valida a senha forte e a confirmação idêntica.
 */
export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, 'Senha é obrigatória')
      .min(5, 'Senha deve ter no mínimo 5 caracteres')
      .max(128, 'Senha deve ter no máximo 128 caracteres')
      .regex(
        strongPasswordRegex,
        'Senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial (@$!%*?&)',
      ),
    confirmPassword: z.string().min(1, 'Confirmação de senha é obrigatória'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'A confirmação de senha deve ser igual à nova senha',
    path: ['confirmPassword'],
  });

/**
 * Tipo inferido do schema de redefinição de senha.
 */
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
