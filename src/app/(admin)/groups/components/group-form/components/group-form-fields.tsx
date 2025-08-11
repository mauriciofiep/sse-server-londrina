import {
  Checkbox,
  Input,
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';

import { Control, Controller, FieldErrors, UseFormRegister } from 'react-hook-form';
import type { z } from 'zod';
import { GroupFormMode } from '~/interfaces/group';
import { OperationMode } from '~/interfaces/operation-modes';
import { Telemanagement } from '~/interfaces/telemanagement-params';
import { groupFormSchema } from '~/validations/groups';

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

  const renderCheckboxField = ({ name, label }: { name: keyof GroupFormData; label: string }) => {
    if (mode !== GroupFormMode.EDIT && mode !== GroupFormMode.VIEW) return;
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Label className="flex gap-1 items-center">
            <Checkbox
              checked={field.value ? true : false}
              onCheckedChange={field.onChange}
              disabled={isDisabled}
            />
            {label}
          </Label>
        )}
      />
    );
  };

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
          className="mt-2"
        />
        {errors.name && <small className="text-danger">{errors.name.message}</small>}
      </div>

      <div className="flex flex-col gap-2">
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

        <div className="mt-1 flex items-center gap-2">
          {renderCheckboxField({
            name: 'apply_operation_parameters_for_subgroups',
            label: 'Aplicar config. de Operação padrão para subgrupos',
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div>
          <Label htmlFor="telemanagement_parameter" className="text-nowrap">
            Config. de Parâmetros*
          </Label>
          <Controller
            name="telemanagement_parameter_id"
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
                  aria-invalid={errors.telemanagement_parameter_id ? 'true' : 'false'}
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
          {errors.telemanagement_parameter_id && (
            <small className="text-danger">{errors.telemanagement_parameter_id.message}</small>
          )}
        </div>
        <div className="mt-1 flex items-center gap-2">
          {renderCheckboxField({
            name: 'apply_telemanagement_parameters_for_subgroups',
            label: 'Aplicar config. de parâmetros para subgrupos',
          })}
        </div>
      </div>
    </div>
  );
}
