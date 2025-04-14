import React from 'react';
import { Control, Path, FieldValues } from 'react-hook-form';
import { FormField, FormItem, Label, Toggle, FormMessage } from '@/components/ui';

interface StatusToggleFieldProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  read_only?: boolean;
  isPending?: boolean;
  label?: string;
}

export function StatusToggleField<TFieldValues extends FieldValues>({
  control,
  name,
  read_only = false,
  isPending = false,
  label = 'Status*',
}: StatusToggleFieldProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Label className="font-semibold">{label}</Label>
          <div className="mt-2 flex items-center space-x-2">
            <Toggle
              pressed={field.value === 1}
              onPressedChange={(pressed: boolean) => !read_only && pressed && field.onChange(1)}
              className="data-[state=on]:bg-green-600 data-[state=on]:text-white transition-colors"
              disabled={read_only || isPending}
            >
              Ativo
            </Toggle>
            <Toggle
              pressed={field.value === 0}
              onPressedChange={(pressed: boolean) => !read_only && pressed && field.onChange(0)}
              className="data-[state=on]:bg-red-600 data-[state=on]:text-white transition-colors"
              disabled={read_only || isPending}
            >
              Inativo
            </Toggle>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
