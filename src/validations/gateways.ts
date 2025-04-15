import { z } from 'zod';
import { macRegex } from './modules';

// Exemplo de regex que valida endereços MAC no formato XX:XX:XX:XX:XX:XX
// Aceita maiúsculas ou minúsculas.

export const createGatewaySchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex, 'Formato de MAC inválido'),
});

export const updateGatewaySchema = z.object({
  mac: z.string().min(1, 'MAC é obrigatório').regex(macRegex, 'Formato de MAC inválido'),
  status: z.number().refine((val) => val === 0 || val === 1, 'Status inválido'),
});
