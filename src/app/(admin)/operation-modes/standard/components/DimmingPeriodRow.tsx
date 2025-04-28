import { Control, FieldPath, FieldValues } from 'react-hook-form';
import { Label, Button, TableRow, TableCell } from '@/components/ui';
import { Trash } from 'lucide-react';
import NumericInputField from '~/components/form/NumericInputField';

// type FormValues = z.infer<typeof createSchema>;

interface DimmingPeriodRowProps<TFormValues extends FieldValues> {
  fieldId: string; // Geralmente field.id
  index: number;
  control: Control<TFormValues>;
  onRemove: (index: number) => void;
  disabled?: boolean;
}

export function DimmingPeriodRow<TFormValues extends FieldValues>({
  fieldId,
  index,
  control,
  onRemove,
  disabled,
}: DimmingPeriodRowProps<TFormValues>) {
  return (
    <TableRow key={fieldId} className=" border-none">
      <TableCell className="align-top p-1">
        <div className="py-2">
          <Label>Período {index + 1}</Label>
        </div>
      </TableCell>
      <TableCell className="align-top  p-1">
        {/* Campo para Time */}
        <NumericInputField
          control={control}
          name={`dimming_periods.${index}.time` as FieldPath<TFormValues>}
          // label={index === 0 ? 'Tempo* (min)' : ''}
          disabled={disabled}
          placeholder="Ex: 50"
          integer
        />
      </TableCell>
      <TableCell className="align-top  p-1">
        {/* campo potencia */}
        <NumericInputField
          control={control}
          name={`dimming_periods.${index}.power` as FieldPath<TFormValues>}
          // label={index === 0 ? 'Potência* (%)' : ''}
          disabled={disabled}
          placeholder="Ex: 50"
        />
      </TableCell>
      <TableCell className="align-top  p-1">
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
