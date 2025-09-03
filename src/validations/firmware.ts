import { z } from 'zod';
import { optionalString, positiveInt } from './base/common';

export const firmwareFormSchema = z.object({
  file: z.instanceof(File, { message: 'Arquivo é obrigatório.' }).refine(
    (file) => {
      const extension = file.name.toLowerCase().split('.').pop();
      return extension === 'gbl';
    },
    { message: 'Apenas arquivos com extensão .gbl são permitidos.' },
  ),
  checksum: z
    .string()
    .min(1, { message: 'Checksum é obrigatório.' })
    .regex(/^[a-fA-F0-9]+$/, { message: 'Checksum deve ser um hash hexadecimal válido.' }),
  observation: optionalString,
  version: z.string().min(1, { message: 'Versão é obrigatória.' }),
});

export type FirmwareFormData = z.infer<typeof firmwareFormSchema>;

export const firmwareTestFormSchema = z
  .object({
    file: z.number().positive({ message: 'Arquivo de firmware é obrigatório.' }),
    point_type: z.string().min(1, { message: 'Tipo de ponto é obrigatório.' }),
    qtd_max: z.number().positive({ message: 'Quantidade máxima deve ser um número positivo.' }),
    qtd_selected: z.number().min(0, { message: 'Quantidade selecionada não pode ser negativa.' }),
    selected_points: z.array(z.string()).default([]),
  })
  .refine((data) => data.qtd_selected <= data.qtd_max, {
    message: 'Quantidade de pontos selecionados não pode exceder o limite máximo.',
    path: ['qtd_selected'],
  })
  .refine((data) => data.selected_points.length > 0, {
    message: 'É necessário selecionar pelo menos um ponto no mapa.',
    path: ['selected_points'],
  });

export type FirmwareTestFormData = z.infer<typeof firmwareTestFormSchema>;

export const firmwareUpdateFormSchema = z.object({
  file: positiveInt,
  total_telemanagement_modules: positiveInt,
  updated_telemanagement_modules: positiveInt,
  outdated_telemanagement_modules: positiveInt,
  observation: optionalString,
});

export type FirmwareUpdateFormData = z.infer<typeof firmwareUpdateFormSchema>;
