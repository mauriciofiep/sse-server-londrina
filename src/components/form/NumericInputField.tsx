// components/form/NumericInputField.tsx

import React from 'react';
import { FormField, FormItem, Label, FormControl, Input, FormMessage } from '@/components/ui';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

interface NumericInputFieldProps<TFormValues extends FieldValues> {
  control: Control<TFormValues>;
  name: FieldPath<TFormValues>;
  label?: string;
  placeholder?: string;
  unit?: string;
  disabled?: boolean;
  className?: string;
}

const NumericInputField = <TFormValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  unit,
  disabled = false,
  className,
}: NumericInputFieldProps<TFormValues>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <Label>{label}</Label>
          <FormControl>
            <div className="flex items-center">
              <Input
                type="number"
                {...field}
                className="max-w-24"
                disabled={disabled}
                placeholder={placeholder}
                onChange={(e) => {
                  const value = parseInt(e.target.value, 10);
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

export default NumericInputField;
