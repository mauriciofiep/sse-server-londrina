import React from 'react';
import { Control, FieldPath } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormMessage, Input } from '~/components/ui';
import { LightingPointFormData } from '~/interfaces/public-lighting-point';

interface OccurrenceLimitsProps {
  control: Control<LightingPointFormData>;
  readOnly: boolean;
}

export default function OccurrenceLimits({ control, readOnly }: OccurrenceLimitsProps) {
  const renderInputField = ({
    name,
    min,
    max,
    placeholder = '0%',
  }: {
    name: FieldPath<LightingPointFormData>;
    min: number;
    max: number;
    placeholder?: string;
  }) => (
    <FormField
      control={control}
      name={name}
      render={({ field: { onChange, value, ...restField } }) => (
        <FormItem className="w-full">
          <FormControl>
            <Input
              type="number"
              min={min}
              max={max}
              disabled={readOnly}
              placeholder={placeholder}
              value={value === null || value === undefined ? '' : value}
              onChange={(e) => {
                const val = e.target.value;
                onChange(val === '' ? null : parseFloat(val));
              }}
              {...restField}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
  return (
    <>
      <h3 className="text-base font-semibold border-b py-1 mt-6 mb-4">
        Limites para geração de ocorrências
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Desligada */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Desligada</h4>
          <p className="text-xs text-gray-500 mb-2">Percentual de Potência (%)</p>
          <div className="flex items-start gap-2">
            {renderInputField({ name: 'off_power_min', min: 0, max: 100, placeholder: '0%' })}

            <span className="text-sm text-muted-foreground py-[8px]">até</span>

            {renderInputField({ name: 'off_power_max', min: 0, max: 100, placeholder: '5%' })}
          </div>
        </div>

        {/* Ligada */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Ligada</h4>
          <p className="text-xs text-gray-500 mb-2">Percentual de Potência (%)</p>
          <div className="flex items-start gap-2">
            {renderInputField({ name: 'on_power_min', min: 0, max: 150, placeholder: '95%' })}

            <span className="text-sm text-muted-foreground py-[8px]">até</span>

            {renderInputField({ name: 'on_power_max', min: 0, max: 150, placeholder: '105%' })}
          </div>
        </div>
      </div>
    </>
  );
}
