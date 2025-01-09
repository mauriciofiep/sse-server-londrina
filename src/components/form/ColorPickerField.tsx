import * as React from 'react';
import { HexColorPicker } from 'react-colorful';
import { FormField, FormItem, FormControl, FormMessage, Label, Input } from '@/components/ui';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

interface ColorPickerFieldProps<TFormValues extends FieldValues> {
  control: Control<TFormValues>;
  name: FieldPath<TFormValues>;
  label?: string; // Label opcional
  defaultColor?: string; // Cor padrão opcional
}

/**
 * Componente de Input + Color Picker para React Hook Form
 */
const ColorPickerField = <TFormValues extends FieldValues>({
  control,
  name,
  label = 'Selecione a cor',
  defaultColor = '#b32aa9',
}: ColorPickerFieldProps<TFormValues>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="align-top">
          <Label htmlFor={name}>{label}</Label>
          <FormControl>
            <div>
              <HexColorPicker
                className="max-w-48"
                color={field.value || defaultColor}
                onChange={(newColor) => field.onChange(newColor)}
              />

              {/* Input para digitar manualmente o hexadecimal */}
              <Input
                className="mt-4 max-w-48"
                id={name}
                placeholder="Digite um valor em hexadecimal, ex: #b32aa9"
                value={field.value || defaultColor}
                onChange={(e) => field.onChange(e.target.value)}
                pattern="^#([A-Fa-f0-9]{3}){1,2}$" // Valida apenas hex #RGB ou #RRGGBB
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default ColorPickerField;
