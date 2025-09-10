import z from 'zod';
import { CommandType } from '~/constants/command';
import { positiveInt } from './base/common';

export const commandsSendFormSchema = z
  .object({
    remote_management_module: z.array(z.number()).min(1, 'Selecione ao menos 1 módulo').default([]),
    action: positiveInt,
    password: z.string().min(1, 'Campo obrigatório'),
    p: positiveInt.optional(),
    tr: z.number().int().min(0).optional(),
  })
  .refine(
    (data) => {
      // Se action for 5 (TURN_ON_DIMMING), p é obrigatório
      if (data.action === CommandType.TURN_ON_DIMMING) {
        return data.p !== undefined && data.p !== null;
      }
      return true;
    },
    {
      message: 'Campo potência (p) é obrigatório para comando de dimerização',
      path: ['p'],
    },
  )
  .refine(
    (data) => {
      // Se action for 7 (RESET_LIGHTNING), tr é obrigatório
      if (data.action === CommandType.RESET_LIGHTNING) {
        return data.tr !== undefined && data.tr !== null;
      }
      return true;
    },
    {
      message: 'Campo tempo de reset (tr) é obrigatório para comando de reset',
      path: ['tr'],
    },
  );

export type CommandSendFormData = z.infer<typeof commandsSendFormSchema>;
