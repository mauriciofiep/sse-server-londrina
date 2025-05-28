import {
  Input,
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';

import type { z } from 'zod';
import { GroupFormMode } from '~/interfaces/group';
import { groupFormSchema } from '~/validations/groups';
import { OperationMode } from '~/interfaces/operation-modes';
import { Telemanagement } from '~/interfaces/telemanagement-params';
import { UseFormRegister, FieldErrors, Control, Controller } from 'react-hook-form';

type GroupFormData = z.infer<typeof groupFormSchema>;

interface GroupFormFieldsProps {
  errors: FieldErrors<GroupFormData>;
  register: UseFormRegister<GroupFormData>;
  control: Control<GroupFormData>;
  operatingModes: OperationMode[];
  telemanagements: Telemanagement[];
  onValueChange: <TField extends keyof GroupFormData>(
    field: TField,
    value: GroupFormData[TField],
  ) => void;
  mode: GroupFormMode;
}

export function GroupFormFields({
  errors,
  register,
  control,
  operatingModes,
  telemanagements,
  onValueChange,
  mode,
}: GroupFormFieldsProps) {
  const isDisabled = mode === GroupFormMode.VIEW;
  return (
    <div className="grid grid-cols-1 2xl:grid-cols-3 gap-3">
      <div>
        <Label htmlFor="name" className="text-nowrap">
          Nome do grupo
        </Label>
        <Input
          id="name"
          {...register('name')}
          onChange={(e) => onValueChange('name', e.target.value)}
          disabled={isDisabled}
          aria-invalid={errors.name ? 'true' : 'false'}
        />
        {errors.name && <small className="text-danger">{errors.name.message}</small>}
      </div>

      <div>
        <Label htmlFor="operating_mode" className="text-nowrap">
          Config. de Operação padrão*
        </Label>
        <Controller
          name="operating_mode"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value !== undefined ? String(field.value) : ''}
              onValueChange={(value) => {
                field.onChange(value ? Number(value) : undefined);
              }}
              disabled={isDisabled}
            >
              <SelectTrigger
                id="operating_mode"
                className="mt-2 w-full"
                aria-invalid={errors.operating_mode ? 'true' : 'false'}
              >
                <SelectValue placeholder="Selecionar modo" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {operatingModes.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.description}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        />
        {errors.operating_mode && (
          <small className="text-danger">{errors.operating_mode.message}</small>
        )}
      </div>

      <div>
        <Label htmlFor="telemanagement_parameter" className="text-nowrap">
          Config. de Parâmetros*
        </Label>
        <Controller
          name="telemanagement_parameter"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value !== undefined ? String(field.value) : ''}
              onValueChange={(value) => {
                field.onChange(value ? Number(value) : undefined);
              }}
              disabled={isDisabled}
            >
              <SelectTrigger
                id="telemanagement_parameter"
                className="mt-2 w-full"
                aria-invalid={errors.telemanagement_parameter ? 'true' : 'false'}
              >
                <SelectValue placeholder="Selecionar configuração" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {telemanagements.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.description}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}
        />
        {errors.telemanagement_parameter && (
          <small className="text-danger">{errors.telemanagement_parameter.message}</small>
        )}
      </div>
    </div>
  );
}
