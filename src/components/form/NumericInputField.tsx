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
  step?: string | number;
  integer?: boolean;
}

const NumericInputField = <TFormValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  unit,
  disabled = false,
  className,
  step = 'any',
  integer = false,
}: NumericInputFieldProps<TFormValues>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={className}>
          {label && <Label>{label}</Label>}
          <FormControl>
            <div className="flex items-center">
              <Input
                type="number"
                step={step}
                {...field}
                className={`max-w-24 ${fieldState.error?.message ? 'border-red-600' : ''}`}
                disabled={disabled}
                placeholder={placeholder}
                onChange={(e) => {
                  let value = 0;

                  if (integer) {
                    value = parseInt(e.target.value, 10);
                  } else {
                    value = parseFloat(e.target.value);
                  }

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
