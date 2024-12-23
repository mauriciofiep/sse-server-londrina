import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(1, 'Nome do usuário é obrigatório'),
  email: z.string().email('E-mail inválido'),
  profile_id: z.number().int().positive('Perfil inválido'),
});

export const updateUserSchema = z.object({
  name: z.string().min(1, 'Nome do usuário é obrigatório'),
  email: z.string().email('E-mail inválido'),
  profile_id: z.number().int().positive('Perfil inválido'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});

export const updateUserMeSchema = z.object({
  name: z.string().min(1, 'Nome do usuário é obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(8, 'Senha deve ter no mínimo 6 caracteres').optional().or(z.literal('')),
  password_confirmation: z
    .string()
    .min(8, 'Confirmação de senha deve ter no mínimo 6 caracteres')
    .optional()
    .or(z.literal('')),
});
