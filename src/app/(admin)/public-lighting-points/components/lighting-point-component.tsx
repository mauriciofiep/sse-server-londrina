'use client';
import React, { startTransition, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Modal from '~/components/Modal';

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
  LoadingSpinner,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import {
  ComponentModalFormData,
  ComponentsProps,
  CustomError,
  DirectionMap,
} from '~/interfaces/public-lighting-point';
import { BadgeCase } from '~/components/badge';
import { FormLabel } from '~/components/ui/form';
import { Luminaire } from '~/interfaces/luminaires';
import { FieldPath, useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';
import { Column, DataTable } from '~/components/DataTable';
import { buildSelectOptions } from '~/misc/build-select-options';
import { CirclePlus, Eye, Globe, Pencil, Trash } from 'lucide-react';
import { listAction as listLuminaires } from '~/app/actions/luminaires';
import { componentModalSchema } from '~/validations/public-lighting-point';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';

import { baseDirectionOptions } from '../helpers/select-options';

import { listAction as listComponents } from '~/app/actions/components';
import { Component } from '~/interfaces/components';
import { getGatewaysAction as listGetGateways } from '~/app/actions/gateways';
import { Gateway } from '~/interfaces/gateways';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { deleteComponentFromPoint } from '~/app/actions/public-lighting-points';
import { usePublicLightingPoint } from '../contexts/public-lighting-point-context';
import {
  getRegisteredComponentOptions,
  isCustomError,
  saveComponentLightingPoint,
} from '../helpers/helpers';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { listAction as listModules } from '~/app/actions/modules';
import { Module } from '~/interfaces/modules';

const MapPositionDirectionPicker = dynamic(
  () => import('./form-components/map-position-direction-picker'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

interface ComponentProps {
  components: ComponentsProps[];
  isPending: boolean;
  readOnly: boolean;
}

export default function Components({ components, isPending, readOnly }: ComponentProps) {
  const { point, refresh: refreshPoint } = usePublicLightingPoint();

  const [show, setShow] = useState<boolean>(false);
  const [luminairesOptions, setLuminairesOptions] = useState<DefaultSelectOptions[]>([]);
  const [remoteModulesOptions, setRemoteModulesOptions] = useState<DefaultSelectOptions[]>([]);
  const [componentsOptions, setComponentsOptions] = useState<DefaultSelectOptions[]>([]);
  const [gatewayOptions, setGatewayOptions] = useState<DefaultSelectOptions[]>([]);
  const [isComponentMapModalOpen, setIsComponentMapModalOpen] = useState<boolean>(false);
  const [selectedComponent, setSelectedComponent] = useState<ComponentsProps | undefined>(
    undefined,
  );
  const [modalFormMode, setModalFormMode] = useState<'create' | 'update' | 'view'>('create');

  const { showError, showSuccess, showConfirmation } = useMessageDialog();

  const isDisabled = readOnly || modalFormMode === 'view';

  const componentsType = [
    { label: 'Componente', value: 'components' },
    { label: 'Gateway', value: 'gateway' },
    { label: 'Modulo de telegestão', value: 'module' },
    { label: 'Luminaria', value: 'luminaire' },
  ];

  const form = useForm<ComponentModalFormData>({
    resolver: zodResolver(componentModalSchema),
    defaultValues: {
      component_type: undefined,
      is_reuse: false,
      installation_date: null,
    },
  });

  const selectedType = form.watch('component_type');

  // Resetar campos específicos quando o tipo de componente muda
  useEffect(() => {
    form.clearErrors();
    form.setValue('luminaire_model_id', null);
    form.setValue('remote_management_module_id', null);
    form.setValue('direction', null);
    form.resetField('component_id');
    form.resetField('gateway_id');
  }, [selectedType, form]);

  const renderSelectField = ({
    name,
    label,
    options,
    placeholder = 'Selecionar',
    isNumeric = false,
  }: {
    name: FieldPath<ComponentModalFormData>;
    label: string;
    options: DefaultSelectOptions[] | { label: string; value: string }[];
    placeholder?: string;
    isNumeric?: boolean;
  }) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Label>{label}</Label>
          <Select
            onValueChange={(value) => {
              const convertedValue = isNumeric ? (value ? Number(value) : undefined) : value;
              field.onChange(convertedValue);
            }}
            value={field.value != null ? String(field.value) : ''}
            disabled={isDisabled}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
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

  const handleDelete = async (data: ComponentsProps) => {
    if (!point?.id) return;
    showConfirmation(
      'Confirmar Exclusão',
      ['Você tem certeza que deseja excluir este item?'],
      async () => {
        try {
          const response = await deleteComponentFromPoint(point?.id, {
            component_type: data.type,
            pivot_id: data.pivot_id!,
          });

          if (response.success) {
            showSuccess('Sucesso', ['Exclusão realizada com sucesso!']);
            refreshPoint();
          } else {
            const errorMessages = response.errors
              ? Object.values(response.errors).flat()
              : [response.error || 'Não foi possível deletar o componente. Tente novamente.'];

            throw {
              message: response.error || 'Falha ao deletar componente',
              errors: errorMessages,
              statusCode: response.statusCode,
            } as CustomError;
          }
        } catch (error) {
          if (isCustomError(error)) {
            // Erro customizado - exibe todas as mensagens
            showError('Erro', error.errors);
          } else if (error instanceof Error) {
            // Erro padrão do JavaScript
            showError('Erro', [error.message]);
          } else {
            // Erro desconhecido
            showError('Erro', ['Ocorreu um erro inesperado.']);
          }
        }
      },
    );
  };

  useEffect(() => {
    if (selectedComponent) {
      const resetData: Partial<ComponentModalFormData> = {
        component_type: selectedComponent?.type,
        is_reuse: selectedComponent?.reuse,
        installation_date: selectedComponent?.installation_date,
        luminaire_model_id: Number(
          luminairesOptions.find((option) => option.label === selectedComponent?.model)?.value,
        ),
        remote_management_module_id: Number(
          remoteModulesOptions.find((option) => option.label === selectedComponent?.monitored)
            ?.value,
        ),
        direction: selectedComponent?.direction,
        component_id: Number(
          componentsOptions.find((option) => parseFloat(option.value) === selectedComponent?.id)
            ?.value,
        ),
        gateway_id: Number(
          gatewayOptions.find((option) => option.label === selectedComponent?.mac)?.value,
        ),
      };
      form.reset(resetData);
    }
  }, [
    selectedComponent,
    form,
    gatewayOptions,
    componentsOptions,
    luminairesOptions,
    remoteModulesOptions,
  ]);

  const columns: Column<ComponentsProps>[] = [
    {
      key: 'type',
      header: 'Tipo',
      width: 'w-[100px]',
      render: (item) => (
        <BadgeCase
          value={item.type}
          cases={{
            luminaire: { label: 'Luminaria', variant: 'success' },
            gateway: { label: 'Gateway', variant: 'info' },
            module: { label: 'Modulo', variant: 'warning' },
            components: { label: 'Componente', variant: 'secondary' },
          }}
        />
      ),
    },
    {
      key: 'model',
      header: 'Modelo de luminária',
      render: (item) => <span className="text-nowrap">{item.model}</span>,
    },
    {
      key: 'mac',
      header: 'código de identificação',
      className: 'text-center',
      width: 'w-[150px]',
      render: (item) => <div className="text-center">{item.mac ?? '--'}</div>,
    },
    {
      key: 'reuse',
      header: 'Reaproveitamento',
      className: 'text-center',
      width: 'w-[150px]',
      render: (item) => (
        <div className="flex items-center justify-center">
          <BadgeCase
            value={item.reuse}
            cases={{
              true: { label: 'Sim', variant: 'success' },
              false: { label: 'Não', variant: 'danger' },
            }}
          />
        </div>
      ),
    },
    {
      key: 'monitored',
      header: 'Monitorado por',
      className: 'text-center',
      width: 'w-[160px]',
      render: (item) => <div className="text-center">{item.monitored ?? '--'}</div>,
    },
    {
      key: 'direction',
      header: 'Direção',
      className: 'text-center',
      width: 'w-[100px]',
      render: (item) => (
        <div className="flex items-center justify-center">
          <BadgeCase
            value={item.direction}
            cases={{
              L: { label: 'Leste', variant: 'light' },
              O: { label: 'Oeste', variant: 'light' },
              N: { label: 'Norte', variant: 'light' },
              S: { label: 'Sul', variant: 'light' },
            }}
            defaultCase={{ label: '---', variant: 'light' }}
          />
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Operações',
      className: 'text-center',
      width: 'w-[120px]',
      render: (item) => (
        <div className="text-center">
          <div className="inline-flex items-center gap-3">
            <Button
              type="button"
              size={'sm'}
              variant={'actionLink'}
              onClick={() => {
                console.log('View button clicked', item);
                setSelectedComponent(item);
                setModalFormMode('view');
                if (['module', 'gateway'].includes(item.type)) {
                  console.log('Visualizar modelo 1', item);
                } else {
                  console.log('Visualizar formulário', item);
                  setShow(true);
                }
              }}
              className="p-0"
              title="Visualizar"
            >
              <Eye />
            </Button>

            <Button
              type="button"
              size={'sm'}
              variant={'actionLink'}
              onClick={() => {
                console.log('Edit button clicked', item);
                setSelectedComponent(item);
                setModalFormMode('update');
                setShow(true);
              }}
              className={`p-0 ${isDisabled && 'cursor-not-allowed'}`}
              title="Editar"
              disabled={isDisabled}
            >
              <Pencil />
            </Button>

            <Button
              type="button"
              size={'sm'}
              variant={'actionLink'}
              onClick={() => handleDelete(item)}
              className="p-0"
              title="Remover"
              disabled={isDisabled}
            >
              <Trash />
            </Button>
          </div>
        </div>
      ),
    },
  ];

  const onSubmit = async (data: ComponentModalFormData) => {
    if (modalFormMode === 'view') return;

    try {
      const response = await saveComponentLightingPoint(modalFormMode, point!, data);

      if (!response.success) {
        console.warn('Falha na resposta da API:', response);

        if (response.errors) {
          setFormErrorsFromApi(response.errors, form.setError);
        }

        showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
        return;
      }

      showSuccess('Sucesso', [response.message || 'Componente salvo com sucesso.']);

      refreshPoint();
      setShow(false);
    } catch (error) {
      console.error('Erro no onSubmit:', error);
      showError('Erro', ['Falha ao processar os dados do componente.']);
    }

    // Aqui você adicionaria a lógica para salvar o componente,
    // incluindo data.latitude e data.longitude se eles existirem.
    // setShow(false); // Fechar modal principal do componente
    // form.reset(); // Resetar formulário para a próxima adição
  };

  useEffect(() => {
    startTransition(async () => {
      try {
        const [luminairesRes, componentsRes, gatewayRes, moduleRes] = await Promise.all([
          listLuminaires({ status: '1', per_page: 1000 }),
          listComponents({ status: '1', per_page: 1000 }),
          listGetGateways({ status: '1', linked: '0', per_page: 1000 }),
          listModules({ status: '1', linked: '0', per_page: 1000 }),
        ]);
        const errors = [
          [!luminairesRes.success, luminairesRes.error],
          [!componentsRes.success, componentsRes.error],
          [!gatewayRes.success, gatewayRes.error],
          [!moduleRes.success, moduleRes.error],
        ].filter(([hasError]) => hasError);

        if (errors.length > 0) {
          throw new Error(errors.map(([, e]) => e).join(' | '));
        }

        setLuminairesOptions(
          buildSelectOptions<Luminaire>({
            items: luminairesRes.data ?? [],
            valueKey: 'id',
            labelKey: 'model',
            includeDefaultOption: false,
          }),
        );

        setRemoteModulesOptions(
          buildSelectOptions<Module>({
            items: moduleRes.data ?? [],
            valueKey: 'id',
            labelKey: 'mac',
            includeDefaultOption: false,
          }),
        );

        setComponentsOptions(
          buildSelectOptions<Component>({
            items: componentsRes.data ?? [],
            valueKey: 'id',
            labelKey: 'name',
            includeDefaultOption: false,
          }),
        );
        setGatewayOptions(
          buildSelectOptions<Gateway>({
            items: gatewayRes.data ?? [],
            valueKey: 'id',
            labelKey: 'mac',
            includeDefaultOption: false,
          }),
        );
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro interno ao buscar informações.']);
        return;
      }
    });
  }, [point?.components?.data, showError]);

  const usedModules = (point?.components?.data ?? [])
    .filter((c) => c.type === 'luminaire' && c.monitored)
    .map((c) => String(c.monitored));

  const monitoredLighting = (point?.components?.data ?? [])
    .filter((c) => c.type === 'luminaire' && c.monitored)
    .map((c) => String(c.model));

  return (
    <>
      <h3 className="text-base font-semibold border-b py-1 mt-6 mb-4">Componentes</h3>
      <div className="grid grid-cols-1 md:grid-cols-4">
        <Button
          type="button"
          disabled={readOnly || isPending}
          onClick={() => {
            setShow(true);
            form.reset();
          }}
        >
          <CirclePlus /> Adicionar componente
        </Button>
      </div>

      <DataTable<ComponentsProps>
        columns={columns}
        data={components || []}
        loading={isPending}
        noDataMessage="Nenhum dado disponível"
      />

      <Modal
        open={show}
        onClose={() => {
          setShow(false);
          form.reset();
        }}
        title="Cadastrar Componente"
        size="lg"
        footer={
          <>
            <Button
              variant="outline"
              type="button"
              disabled={readOnly}
              onClick={() => {
                setShow(false);
                form.reset();
              }}
            >
              Cancelar
            </Button>

            <Button type="button" disabled={isDisabled} onClick={form.handleSubmit(onSubmit)}>
              {form.formState.isSubmitting ? 'Salvando...' : 'Salvar'}
            </Button>
          </>
        }
      >
        <Form {...form}>
          <form onSubmit={readOnly ? (e) => e.preventDefault() : form.handleSubmit(onSubmit)}>
            {/* Tipo do componente */}
            {renderSelectField({
              name: 'component_type',
              label: 'Tipo *',
              options: componentsType,
            })}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {selectedType === 'luminaire' && (
                <>
                  {/* Modelo do da luminaria */}
                  {renderSelectField({
                    name: 'luminaire_model_id',
                    label: 'Modelo de luminaria *',
                    options: luminairesOptions,
                    isNumeric: true,
                  })}

                  {/* Modulo de telegestão */}
                  {renderSelectField({
                    name: 'remote_management_module_id',
                    label: 'Modulo de telegestão',
                    options: getRegisteredComponentOptions(
                      point?.components?.data,
                      'module',
                      'mac',
                      usedModules,
                    ),
                    isNumeric: true,
                  })}

                  {/* Direção da luminaria */}
                  {renderSelectField({
                    name: 'direction',
                    label: 'Direção da luminaria',
                    options: baseDirectionOptions,
                  })}

                  <Button
                    type="button"
                    onClick={() => setIsComponentMapModalOpen(true)}
                    disabled={isDisabled}
                    className="md:mt-7.5"
                  >
                    <Globe /> Configurar direção
                  </Button>
                </>
              )}
              {selectedType === 'module' && (
                <>
                  {renderSelectField({
                    name: 'luminaire_model_id',
                    label: 'Modelo de luminaria',
                    options: getRegisteredComponentOptions(
                      point?.components?.data,
                      'luminaire',
                      'model',
                      monitoredLighting,
                    ),
                    isNumeric: true,
                  })}

                  {renderSelectField({
                    name: 'remote_management_module_id',
                    label: 'Modulo de telegestão *',
                    options: remoteModulesOptions,
                    isNumeric: true,
                  })}
                </>
              )}

              {selectedType === 'gateway' && (
                <>
                  {renderSelectField({
                    name: 'gateway_id',
                    label: 'Gateway *',
                    options: gatewayOptions,
                    isNumeric: true,
                  })}
                </>
              )}
              {selectedType === 'components' && (
                <>
                  {renderSelectField({
                    name: 'component_id',
                    label: 'Componente *',
                    options: componentsOptions,
                    isNumeric: true,
                  })}
                </>
              )}
            </div>

            {/* campos em comum */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4">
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
          </form>
        </Form>
        <div>
          {point && isComponentMapModalOpen && (
            <Modal
              open={isComponentMapModalOpen}
              onClose={() => setIsComponentMapModalOpen(false)}
              title="Selecione a Localização no Mapa"
              size="xl"
              showCloseButton
              showCloseButtonText="Selecionar"
            >
              <MapPositionDirectionPicker
                lat={parseFloat(point?.latitude)}
                lng={parseFloat(point?.longitude)}
                color={point?.representative_color ?? '#4c5046'}
                direction={form.getValues('direction') as DirectionMap['label']}
                onChange={({ direction }) => {
                  form.setValue('direction', direction as DirectionMap['label'], {
                    shouldValidate: true,
                    shouldTouch: true,
                  });
                }}
                showDirection
                readOnly={readOnly}
              />
            </Modal>
          )}
        </div>
      </Modal>
    </>
  );
}
