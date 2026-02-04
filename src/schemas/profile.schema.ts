import { z } from 'zod';

/**
 * Schema de validacao do formulario de perfil.
 */
export const profileSchema = z
  .object({
    name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
    email: z.string().email('Email invalido'),
    phone: z.string().optional().nullable(),
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) {
        return false;
      }
      return true;
    },
    {
      message: 'Senha atual e obrigatoria para alterar a senha',
      path: ['currentPassword'],
    }
  )
  .refine(
    (data) => {
      if (data.newPassword && data.newPassword !== data.confirmPassword) {
        return false;
      }
      return true;
    },
    {
      message: 'As senhas nao coincidem',
      path: ['confirmPassword'],
    }
  );

/**
 * Tipo inferido do schema de perfil.
 */
export type ProfileFormData = z.infer<typeof profileSchema>;
