import { z } from 'zod';

// Exemplo de regex que valida endereços MAC no formato XX:XX:XX:XX:XX:XX
// Aceita maiúsculas ou minúsculas.
export const macRegex = /^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/;

export const createSchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex, 'Formato de MAC inválido'),
});

export const updateSchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex, 'Formato de MAC inválido'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
