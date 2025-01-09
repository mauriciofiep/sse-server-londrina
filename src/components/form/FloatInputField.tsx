import React from 'react';
import { FormField, FormItem, Label, FormControl, Input, FormMessage } from '@/components/ui';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

interface FloatInputFieldProps<TFormValues extends FieldValues> {
  control: Control<TFormValues>;
  name: FieldPath<TFormValues>;
  label?: string;
  placeholder?: string;
  unit?: string;
  disabled?: boolean;
  className?: string;
  /**
   * Especifique o step para controlar quantas casas decimais você permite.
   * "any" aceita qualquer valor decimal, ou "0.01" para 2 casas decimais, etc.
   */
  step?: string | number;
}

const FloatInputField = <TFormValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  unit,
  disabled = false,
  className,
  step = 'any', // passo padrão para permitir qualquer decimal
}: FloatInputFieldProps<TFormValues>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          {label && <Label>{label}</Label>}

          <FormControl>
            <div className="flex items-center">
              <Input
                type="number"
                step={step}
                {...field}
                className="max-w-24"
                disabled={disabled}
                placeholder={placeholder}
                onChange={(e) => {
                  const value = parseFloat(e.target.value);
                  if (Number.isNaN(value)) {
                    field.onChange('');
                    return;
                  }
                  field.onChange(value);
                }}
              />
              {unit && <span className="ml-2">{unit}</span>}
            </div>
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default FloatInputField;
