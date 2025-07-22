import React from 'react';

import {
  Button,
  Checkbox,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import {
  getRegisteredComponentOptions,
  mergeOptionsWithLinkedComponent,
} from '../../../helpers/helpers';
import { Globe } from 'lucide-react';
import { FormLabel } from '~/components/ui/form';
import { UseFormReturn, FieldPath } from 'react-hook-form';
import { baseDirectionOptions } from '../../../helpers/select-options';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { ComponentModalFormData, ComponentsProps } from '~/interfaces/public-lighting-point';

interface ComponentModalFormProps {
  form: UseFormReturn<ComponentModalFormData>;
  formMode: 'create' | 'update' | 'view';
  selectedType: string | undefined;
  selectedComponent: ComponentsProps | undefined;
  isDisabled: boolean;
  components: ComponentsProps[];
  luminairesOptions: DefaultSelectOptions[];
  remoteModulesOptions: DefaultSelectOptions[];
  componentsOptions: DefaultSelectOptions[];
  gatewayOptions: DefaultSelectOptions[];
  onOpenMapModal: () => void;
}

const COMPONENT_TYPES = [
  { label: 'Componente', value: 'components' },
  { label: 'Gateway', value: 'gateway' },
  { label: 'Modulo de telegestão', value: 'module' },
  { label: 'Luminaria', value: 'luminaire' },
];

export function ComponentModalForm({
  form,
  formMode,
  selectedType,
  selectedComponent,
  isDisabled,
  components,
  luminairesOptions,
  remoteModulesOptions,
  componentsOptions,
  gatewayOptions,
  onOpenMapModal,
}: ComponentModalFormProps) {
  const usedModules = (components ?? [])
    .filter((c) => c.type === 'luminaire' && c.monitored)
    .map((c) => String(c.monitored));

  const renderSelectField = ({
    name,
    label,
    options,
    placeholder = 'Selecionar',
    isNumeric = false,
    disabled = false,
    clearSelection = false,
  }: {
    name: FieldPath<ComponentModalFormData>;
    label: string;
    options: DefaultSelectOptions[] | { label: string; value: string }[];
    placeholder?: string;
    isNumeric?: boolean;
    disabled?: boolean;
    clearSelection?: boolean;
  }) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Label>{label}</Label>
          <Select
            onValueChange={(value) => {
              const convertedValue = value === '-1' ? null : isNumeric ? Number(value) : value;
              field.onChange(convertedValue);
            }}
            value={field.value != null ? String(field.value) : ''}
            disabled={isDisabled || disabled}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {clearSelection && (
                <SelectItem key="__none__" value="-1">
                  Nenhum
                </SelectItem>
              )}

              {options.map((option) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  const renderFieldsByType = () => {
    switch (selectedType) {
      case 'luminaire':
        return (
          <>
            {renderSelectField({
              name: 'luminaire_model_id',
              label: 'Modelo de luminaria *',
              options: luminairesOptions,
              isNumeric: true,
            })}

            {renderSelectField({
              name: 'remote_management_module_id',
              label: 'Modulo de telegestão vinculado',
              options: mergeOptionsWithLinkedComponent({
                options: getRegisteredComponentOptions(components, 'module', 'mac', usedModules),
                selected: selectedComponent,
                components: components,
              }),
              isNumeric: true,
              clearSelection: true,
            })}
            {renderSelectField({
              name: 'direction',
              label: 'Direção da luminaria',
              options: baseDirectionOptions,
            })}
            <Button
              type="button"
              onClick={onOpenMapModal}
              disabled={isDisabled}
              className="md:mt-7.5"
            >
              <Globe /> Configurar direção
            </Button>
          </>
        );

      case 'module':
        return (
          <>
            {renderSelectField({
              name: 'remote_management_module_id',
              label: 'Modulo de telegestão *',
              options: mergeOptionsWithLinkedComponent({
                options: remoteModulesOptions,
                selected: selectedComponent,
                components: components,
              }),
              isNumeric: true,
            })}

            {renderSelectField({
              name: 'luminaire_model_id',
              label: 'Modelo de luminaria vinculado',
              options: getRegisteredComponentOptions(components, 'luminaire', 'model'),
              isNumeric: true,
              clearSelection: true,
            })}
          </>
        );

      case 'gateway':
        return (
          <>
            {renderSelectField({
              name: 'gateway_id',
              label: 'Gateway *',
              options: mergeOptionsWithLinkedComponent({
                options: gatewayOptions,
                selected: selectedComponent,
                components: components,
              }),
              isNumeric: true,
            })}
          </>
        );

      case 'components':
        return (
          <>
            {renderSelectField({
              name: 'component_id',
              label: 'Componente *',
              options: componentsOptions,
              isNumeric: true,
            })}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <Form {...form}>
      <div className="space-y-4">
        {/* Tipo do componente */}
        {renderSelectField({
          name: 'component_type',
          label: 'Tipo *',
          options: COMPONENT_TYPES,
          disabled: formMode === 'update',
        })}

        {/* Campos específicos por tipo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{renderFieldsByType()}</div>

        {/* Campos comuns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <FormField
              control={form.control}
              name="installation_date"
              render={({ field }) => (
                <FormItem>
                  <Label>Data de instalação</Label>
                  <FormControl>
                    <Input
                      id="installation_date"
                      type="date"
                      placeholder="Data da instalação"
                      disabled={isDisabled}
                      onChange={field.onChange}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="md:col-span-2">
            <FormField
              control={form.control}
              name="is_reuse"
              render={({ field }) => (
                <FormItem>
                  <Label className="p-4"></Label>
                  <div className="flex flex-row items-center space-x-2 space-y-0 pt-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isDisabled}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">É reaproveitamento?</FormLabel>
                  </div>
                </FormItem>
              )}
            />
          </div>
        </div>
      </div>
    </Form>
  );
}
