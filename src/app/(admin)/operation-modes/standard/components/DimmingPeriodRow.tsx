import { Control } from 'react-hook-form';
import {
  Label,
  Button,
  FormField,
  FormItem,
  FormMessage,
  FormControl,
  Input,
} from '@/components/ui';
import { createSchema } from '~/validations/operation-modes';
import { z } from 'zod';
import { Trash } from 'lucide-react';
import NumericInputField from '~/components/form/NumericInputField';

type FormValues = z.infer<typeof createSchema>;

interface DimmingPeriodRowProps {
  fieldId: string; // Geralmente field.id
  index: number;
  control: Control<FormValues>;
  onRemove: (index: number) => void;
  disabled?: boolean;
}

export function DimmingPeriodRow({
  fieldId,
  index,
  control,
  onRemove,
  disabled,
}: DimmingPeriodRowProps) {
  return (
    <div key={fieldId} className="mt-4 flex items-end gap-4">
      <Label className="mb-2">Período {index + 1}</Label>

      {/* Campo para Time */}
      <NumericInputField
        control={control}
        name={`diming_periods.${index}.time`}
        label={index === 0 ? 'Tempo* (minutos)' : ''}
        disabled={false}
        placeholder="Ex: 50"
      />

      <FormField
        control={control}
        name={`diming_periods.${index}.power`}
        render={({ field }) => (
          <FormItem>
            <Label>{index === 0 ? 'Tempo* (minutos)' : ''}</Label>
            <FormControl>
              <div className="flex items-center">
                <Input
                  type="number"
                  step={1}
                  {...field}
                  className="max-w-24"
                  disabled={disabled}
                  placeholder={'Ex: 50'}
                  onChange={(e) => {
                    let value = 0;

                    value = parseInt(e.target.value, 10);

                    if (Number.isNaN(value)) {
                      field.onChange('');
                      return;
                    }
                    field.onChange(value);
                  }}
                />
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormMessage />

      {/* Botão para remover período */}
      <Button type="button" variant="ghost" onClick={() => onRemove(index)} aria-label="Remover">
        <Trash size={16} />
      </Button>
    </div>
  );
}
