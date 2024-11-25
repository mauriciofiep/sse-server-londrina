import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Este campo precisa ser preenchido.' })
    .email('Este campo precisa ser um email válido.')
    .trim(),
  password: z.string().min(6, { message: 'A senha deve ter no mínimo 6 caracteres' }).trim(),
});

export const forgotPasswordFormSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Este campo precisa ser preenchido.' })
    .email('Este campo precisa ser um email válido.'),
});

export const resetPasswordFormSchema = z
  .object({
    password: z.string().min(6, { message: 'A senha deve ter no mínimo 6 caracteres' }),
    password_confirmation: z
      .string()
      .min(6, { message: 'A senha deve ter no mínimo 6 caracteres' }),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'As senhas não coincidem',
    path: ['password_confirmation'],
  });
