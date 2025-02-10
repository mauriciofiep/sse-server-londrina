import { Control } from 'react-hook-form';
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
  Label,
  Input,
  Button,
} from '@/components/ui';
import { createSchema } from '~/validations/operation-modes';
import { z } from 'zod';
import { Trash } from 'lucide-react';

type FormValues = z.infer<typeof createSchema>;

interface DimmingPeriodRowProps {
  fieldId: string; // Geralmente field.id
  index: number;
  control: Control<FormValues>;
  onRemove: (index: number) => void;
}

export function DimmingPeriodRow({ fieldId, index, control, onRemove }: DimmingPeriodRowProps) {
  return (
    <div key={fieldId} className="mt-4 flex items-end gap-4">
      <Label className="mb-2">Período {index + 1}</Label>

      {/* Campo para Time */}
      <FormField
        control={control}
        name={`diming_periods.${index}.time`}
        render={({ field }) => (
          <FormItem>
            <Label> {index === 0 ? 'Tempo* (minutos)' : ''}</Label>
            <FormControl>
              <Input className="max-w-36" type="number" placeholder="Ex: 60" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Campo para Power */}
      <FormField
        control={control}
        name={`diming_periods.${index}.power`}
        render={({ field }) => (
          <FormItem>
            <Label> {index === 0 ? 'Potência* (%)' : ''}</Label>
            <FormControl>
              <Input className="max-w-36" type="number" placeholder="Ex: 50" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Botão para remover período */}
      <Button type="button" variant="ghost" onClick={() => onRemove(index)} aria-label="Remover">
        <Trash size={16} />
      </Button>
    </div>
  );
}
