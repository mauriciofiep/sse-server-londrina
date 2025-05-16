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

import { OperationMode } from '~/interfaces/operation-modes';
import { Group, GroupFormMode } from '~/interfaces/group';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { z } from 'zod';
import { groupFormSchema } from '~/validations/groups';
import { Telemanagement } from '~/interfaces/telemanagement-params';

type GroupFormData = z.infer<typeof groupFormSchema>;

interface GroupFormFieldsProps {
  group: Group;
  errors: FieldErrors<GroupFormData>;
  register: UseFormRegister<GroupFormData>;
  operatingModes: OperationMode[];
  telemanagements: Telemanagement[];
  onValueChange: (field: keyof GroupFormData, value: unknown) => void;
  mode: GroupFormMode;
}

export function GroupFormFields({
  group,
  errors,
  register,
  operatingModes,
  telemanagements,
  onValueChange,
  mode,
}: GroupFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 2xl:grid-cols-3 gap-3">
      <div>
        <Label htmlFor="name" className="text-nowrap">
          Nome do grupo
        </Label>
        <Input
          {...register('name')}
          value={group?.name ?? ''}
          onChange={(e) => onValueChange('name', e.target.value)}
          disabled={mode === GroupFormMode.VIEW}
        />
        {errors.name && <small className="text-danger">{errors.name.message}</small>}
      </div>

      <div>
        <Label htmlFor="operating_mode" className="text-nowrap">
          Config. de Operação padrão*
        </Label>
        <Select
          {...register('operating_mode')}
          onValueChange={(val) => onValueChange('operating_mode', Number(val))}
          value={
            typeof group?.operating_mode === 'object'
              ? String(group.operating_mode.id)
              : String(group?.operating_mode ?? '')
          }
          disabled={mode === GroupFormMode.VIEW}
        >
          <SelectTrigger id="operating_mode" className="mt-2 w-full">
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
        {errors.operating_mode && (
          <small className="text-danger">{errors.operating_mode.message}</small>
        )}
      </div>

      <div>
        <Label htmlFor="telemanagement_parameter" className="text-nowrap">
          Config. de Parâmetros*
        </Label>
        <Select
          {...register('telemanagement_parameter')}
          onValueChange={(val) => onValueChange('telemanagement_parameter', Number(val))}
          value={
            typeof group?.telemanagement_parameter === 'object'
              ? String(group.telemanagement_parameter.id)
              : String(group?.telemanagement_parameter ?? '')
          }
          disabled={mode === GroupFormMode.VIEW}
        >
          <SelectTrigger id="telemanagement_parameter" className="mt-2 w-full">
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
        {errors.telemanagement_parameter && (
          <small className="text-danger">{errors.telemanagement_parameter.message}</small>
        )}
      </div>
    </div>
  );
}
