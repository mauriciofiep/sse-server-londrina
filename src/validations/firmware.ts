import { z } from 'zod';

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
  observation: z.string().optional(),
  version: z.string().min(1, { message: 'Versão é obrigatória.' }),
});

export type FirmwareFormData = z.infer<typeof firmwareFormSchema>;
