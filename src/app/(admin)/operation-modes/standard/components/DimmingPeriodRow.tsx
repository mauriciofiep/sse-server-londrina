import { Control } from 'react-hook-form';
import { Label, Button, TableRow, TableCell } from '@/components/ui';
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
    <TableRow key={fieldId} className=" border-none">
      <TableCell className="align-middle p-1">
        <Label className="mb-2">Período {index + 1}</Label>
      </TableCell>
      <TableCell className="align-middle  p-1">
        {/* Campo para Time */}
        <NumericInputField
          control={control}
          name={`dimming_periods.${index}.time`}
          // label={index === 0 ? 'Tempo* (min)' : ''}
          disabled={disabled}
          placeholder="Ex: 50"
          integer
        />
      </TableCell>
      <TableCell className="align-middle  p-1">
        {/* campo potencia */}
        <NumericInputField
          control={control}
          name={`dimming_periods.${index}.power`}
          // label={index === 0 ? 'Potência* (%)' : ''}
          disabled={disabled}
          placeholder="Ex: 50"
        />
      </TableCell>
      <TableCell className="align-middle  p-1">
        {/* Botão para remover período */}
        <Button
          type="button"
          variant="ghost"
          onClick={() => onRemove(index)}
          aria-label="Remover"
          disabled={disabled}
        >
          <Trash size={16} />
        </Button>
      </TableCell>
    </TableRow>
  );
}
