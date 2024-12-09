import { z } from 'zod';

export const createProfileSchema = z.object({
  name: z.string().min(1, 'Nome do perfil é obrigatório'),
  permissions: z.array(z.string()).min(1, 'Selecione pelo menos uma permissão'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1, 'Nome do perfil é obrigatório'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
  permissions: z.array(z.string()).min(1, 'Selecione pelo menos uma permissão'),
});
