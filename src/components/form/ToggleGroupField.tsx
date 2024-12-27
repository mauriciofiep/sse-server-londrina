// components/form/ToggleGroupField.tsx

import React from 'react';
import { FormField, FormItem, Label, FormControl, FormMessage } from '@/components/ui';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import { Toggle } from '@/components/ui';

interface ToggleGroupFieldProps<TFormValues extends FieldValues> {
  control: Control<TFormValues>;
  name: FieldPath<TFormValues>;
  label: string;
  disabled?: boolean;
  className?: string;
}

const ToggleGroupField = <TFormValues extends FieldValues>({
  control,
  name,
  label,
  disabled = false,
  className,
}: ToggleGroupFieldProps<TFormValues>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={`${className} mb-4`}>
          <Label className="font-bold">{label}</Label>
          <FormControl>
            <div className="flex items-center space-x-2 mt-2">
              <Toggle
                pressed={field.value === 1}
                onPressedChange={(pressed: boolean) => pressed && field.onChange(1)}
                className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
                disabled={disabled}
              >
                Sim
              </Toggle>
              <Toggle
                pressed={field.value === 0}
                onPressedChange={(pressed: boolean) => pressed && field.onChange(0)}
                className="data-[state=on]:bg-red-600 data-[state=on]:text-white transition-colors"
                disabled={disabled}
              >
                Não
              </Toggle>
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default ToggleGroupField;
