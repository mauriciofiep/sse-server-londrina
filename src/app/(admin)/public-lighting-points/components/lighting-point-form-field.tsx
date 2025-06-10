'use client';

import React, { useCallback, useEffect, useState, useTransition } from 'react';
import dynamic from 'next/dynamic';
import Modal from '~/components/Modal';

import { z } from 'zod';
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
  Textarea,
} from '~/components/ui';
import { useForm } from 'react-hook-form';
import { ROUTES } from '~/configs/routes';
import { Group } from '~/interfaces/group';
import { BadgeCase } from '~/components/badge';
import { FormLabel } from '~/components/ui/form';
import { getGroupsAction } from '~/app/actions/group';
import { zodResolver } from '@hookform/resolvers/zod';
import { City, State } from '~/interfaces/state-city';
import { Column, DataTable } from '~/components/DataTable';
import { FormActions } from '~/components/form/FormActions';
import { listStatesOrCities } from '~/app/actions/states-cities';
import { buildSelectOptions } from '~/misc/build-select-options';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { getAddressFromCoordinates } from '~/app/actions/geo-localization';
import { basePointTypeOptions, baseRegionOptions } from '../helpers/select-options';
import {
  ComponentsProps,
  LightingPoint,
  LightingPointFormData,
} from '~/interfaces/public-lighting-point';

const LocationMap = dynamic(() => import('./location-selector-point'), {
  ssr: false,
  loading: () => <LoadingSpinner />,
});

interface LightingPointFormProps {
  point?: LightingPoint;
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
}

export default function LightingPointForm({
  point,
  schema,
  readOnly = false,
}: LightingPointFormProps) {
  // const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess, showConfirmation } = useMessageDialog();

  const [cities, setCities] = useState<DefaultSelectOptions[]>([]);
  const [states, setStates] = useState<DefaultSelectOptions[]>([]);
  const [groupOptions, setGroupOptions] = useState<DefaultSelectOptions[]>();
  const [isMapModalOpen, setMapModalOpen] = useState<boolean>(false);
  const [isSuperPoint, setIsSuperPoint] = useState<boolean>(point?.is_super ?? false);

  const form = useForm<LightingPointFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      tag: undefined,
      consumer_unit_code: undefined,
      point_type: '',
      photo_lighting_point: null,
      is_risk_area_for_wiring_theft: false,
      latitude: '',
      longitude: '',
      region: '',
      public_place: '',
      number: undefined,
      neighborhood: '',
      postal_code: undefined,
      city_id: undefined,
      state_id: undefined,
      observation: '',
      group_id: null,
      is_super: false,
      luminaires_count: undefined,
    },
  });

  async function onSubmit(values: LightingPointFormData) {
    if (readOnly) {
      return;
    }

    startTransition(async () => {
      console.log(values);

      // let result = null;
      // const successMessage = '';
      // if (point.id !== 0) {
      //   result = await updateTemporaryAction(point.id, values);
      // } else {
      //   result = await StoreTemporaryAction(values);
      // }

      // const msg = [] as string[];

      // if (!result?.success) {
      //   if (result.errors) {
      //     setFormErrorsFromApi(result.errors, form.setError);

      //     showError('Erro', [result.error || 'Ocorreu um erro desconhecido.']);
      //   }

      //   return;
      // }

      // msg.push(result?.message || successMessage);
      // showSuccess('Sucesso', msg);

      // router.push(ROUTES.PUBLIC_LIGHTING_POINTS);
    });
  }

  const columns: Column<ComponentsProps>[] = [
    {
      key: 'type',
      header: 'Tipo',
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
      render: (item) => item.mac,
    },
    {
      key: 'reuse',
      header: 'Reaproveitamento',
      render: (item) => (
        <BadgeCase
          value={item.reuse}
          cases={{
            true: { label: 'Sim', variant: 'success' },
            false: { label: 'Não', variant: 'danger' },
          }}
        />
      ),
    },
    {
      key: 'monitored',
      header: 'Monitorado por',
      render: (item) => item.monitored,
    },
    {
      key: 'direction',
      header: 'Direção',
      render: (item) => (
        <BadgeCase
          value={item.direction}
          cases={{
            L: { label: 'Leste', variant: 'light' },
            O: { label: 'Oeste', variant: 'light' },
            N: { label: 'Norte', variant: 'light' },
            S: { label: 'Sul', variant: 'light' },
            C: { label: 'Central', variant: 'light' },
            D: { label: 'Distritos', variant: 'light' },
          }}
          defaultCase={{ label: '---', variant: 'light' }}
        />
      ),
    },
  ];

  useEffect(() => {
    startTransition(async () => {
      try {
        const [statesRes, groupRes] = await Promise.all([
          listStatesOrCities(),
          getGroupsAction({ per_page: 1000 }),
        ]);
        const errors = [
          [!statesRes.success, statesRes.error],
          [!groupRes.success, groupRes.error],
        ].filter(([hasError]) => hasError);

        if (errors.length > 0) {
          throw new Error(errors.map(([, e]) => e).join(' | '));
        }

        setStates(
          buildSelectOptions({
            items: statesRes.data as State[],
            valueKey: 'id',
            labelKey: 'name',
            includeDefaultOption: false,
          }),
        );
        setGroupOptions(
          buildSelectOptions<Group>({
            items: groupRes?.data ?? [],
            valueKey: 'id',
            labelKey: 'name',
            includeDefaultOption: false,
            childrenKey: 'sub_groups',
          }),
        );
      } catch (error) {
        console.error(error);
        showError('Erro', ['Erro interno ao buscar informações.']);
        return;
      }
    });
  }, []);

  const fetchCities = useCallback(async (stateId: number | undefined) => {
    const defaultCityOption = buildSelectOptions({
      items: [],
      valueKey: 'id',
      labelKey: 'name',
      includeDefaultOption: false,
    });

    if (!stateId || stateId === 0) {
      setCities(defaultCityOption);
      return;
    }

    const result = await listStatesOrCities(stateId);
    if (result.success) {
      setCities(
        buildSelectOptions({
          items: result.data as City[],
          valueKey: 'id',
          labelKey: 'name',
          includeDefaultOption: false,
        }),
      );
    } else {
      setCities(defaultCityOption);
    }
  }, []);

  useEffect(() => {
    if (point) {
      if (point.state?.id) {
        fetchCities(point.state.id);
      }
      form.reset({
        tag: point.tag,
        consumer_unit_code: point.consumer_unit_code ?? undefined,
        point_type: point.point_type ?? '',
        photo_lighting_point: null,
        is_risk_area_for_wiring_theft: point.is_risk_area_for_wiring_theft ?? false,
        latitude: point.latitude ?? '',
        longitude: point.longitude ?? '',
        region: point.region ?? null,
        public_place: point.public_place ?? '',
        number: point.number ?? undefined,
        neighborhood: point.neighborhood ?? '',
        postal_code: point.postal_code ?? undefined,
        city_id: point.city?.id ?? undefined,
        state_id: point.state?.id ?? undefined,
        observation: point.observation ?? '',
        group_id: point.group_id ?? null,
        is_super: point.is_super ?? false,
        luminaires_count: undefined,
      });

      setIsSuperPoint(point.is_super ?? false);
    }
  }, [point, form, states, fetchCities]);

  const handleLocationUpdate = (lat: number, lng: number) => {
    form.setValue('latitude', lat.toFixed(6), { shouldValidate: true });
    form.setValue('longitude', lng.toFixed(6), { shouldValidate: true });

    // Inicia a transição para buscar o endereço sem bloquear a UI
    startTransition(async () => {
      const address = await getAddressFromCoordinates(lat, lng);

      if (address) {
        console.log(address);
        form.setValue('public_place', address.road || '', { shouldValidate: true });
        form.setValue('neighborhood', address.suburb || '', { shouldValidate: true });
        form.setValue(
          'postal_code',
          address.postcode ? Number(address.postcode.replace(/\D/g, '')) : undefined,
          { shouldValidate: true },
        );

        const foundState = states.find((s) => s.label === address.state);
        if (foundState && foundState.value !== '0') {
          const state_id = Number(foundState.value);
          form.setValue('state_id', state_id, { shouldValidate: true });

          const foundCity = cities.find((c) => c.label === address.city);
          if (foundCity) {
            form.setValue('city_id', Number(foundCity.value), { shouldValidate: true });
          }
        } else {
          form.setValue('state_id', undefined, { shouldValidate: true });
        }
      }
    });
  };

  const watchedStateId = form.watch('state_id');

  useEffect(() => {
    if (watchedStateId && watchedStateId > 0 && states.length > 0) {
      fetchCities(Number(watchedStateId));
    }
  }, [watchedStateId, fetchCities, states.length]);

  useEffect(() => {
    if (point?.city?.id && cities.length > 0) {
      const cityExists = cities.some((c) => c.value === point?.city?.id.toString()) ?? false;
      if (cityExists) {
        form.setValue('city_id', point.city.id);
      }
    }
  }, [cities, point, form]);

  return (
    <>
      <Form {...form}>
        <form onSubmit={readOnly ? (e) => e.preventDefault() : form.handleSubmit(onSubmit)}>
          <h3 className="text-base font-semibold border-b py-1 mb-4">Identificação</h3>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="tag"
                  render={({ field: { onChange, value, ...restField } }) => (
                    <FormItem>
                      <Label htmlFor="tag">Etiqueta do ponto *</Label>
                      <FormControl>
                        <Input
                          id="tag"
                          type="number"
                          placeholder="Etiqueta do ponto"
                          disabled={readOnly}
                          onChange={(e) => {
                            const value = e.target.value;
                            onChange(value === '' ? undefined : parseInt(value, 10));
                          }}
                          value={value === undefined || value === null ? '' : String(value)}
                          {...restField}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="consumer_unit_code"
                  render={({ field: { onChange, value, ...restField } }) => (
                    <FormItem>
                      <Label htmlFor="consumer_unit_code">Unidade Consumidora</Label>
                      <FormControl>
                        <Input
                          id="consumer_unit_code"
                          type="number"
                          placeholder="Unidade Consumidora"
                          disabled={readOnly}
                          onChange={(e) => {
                            const value = e.target.value;
                            onChange(value === '' ? undefined : parseInt(value, 10));
                          }}
                          value={value === undefined || value === null ? '' : String(value)}
                          {...restField}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="point_type"
                  render={({ field }) => (
                    <FormItem>
                      <Label>Tipo do ponto *</Label>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={readOnly}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {basePointTypeOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="md:col-span-2 flex flex-col sm:flex-row gap-x-4 gap-y-2 pt-4">
                <FormField
                  control={form.control}
                  name="is_risk_area_for_wiring_theft"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={readOnly}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Em área de risco de furto de fiação
                      </FormLabel>
                    </FormItem>
                  )}
                />
                {/* Adicionar campo de quantidade de luminarias se for super poste */}
                <FormField
                  control={form.control}
                  name="is_super"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(value) => {
                            const isChecked = value as boolean;
                            field.onChange(isChecked);
                            setIsSuperPoint(isChecked);
                            if (!isChecked) {
                              form.setValue('luminaires_count', undefined, {
                                shouldValidate: true,
                              });
                            }
                          }}
                          disabled={readOnly}
                        />
                      </FormControl>
                      <FormLabel className="font-normal">É super poste</FormLabel>
                    </FormItem>
                  )}
                />
                {isSuperPoint && (
                  <FormField
                    control={form.control}
                    name="luminaires_count"
                    render={({ field: { onChange, value, ...restField } }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            id="luminaires_count"
                            type="number"
                            placeholder="Quantidade de luminarias"
                            disabled={readOnly}
                            onChange={(e) => {
                              const val = e.target.value;
                              onChange(val === '' ? undefined : parseInt(val, 10));
                            }}
                            value={value === undefined || value === null ? '' : String(value)}
                            {...restField}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </div>
            <div className="col-span-12 md:col-span-4">segunda coluna para upload de foto</div>
          </div>

          <h3 className="text-base font-semibold border-b py-1 mt-6 mb-4">Localização</h3>
          <div className="space-y-4">
            {/* primeira row */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
              <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="latitude" className="font-semibold">
                      Latitude *
                    </Label>
                    <FormControl>
                      <Input id="latitude" placeholder="Latitude" disabled={readOnly} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                  <FormItem>
                    <Label htmlFor="tag" className="font-semibold">
                      Longitude *
                    </Label>
                    <FormControl>
                      <Input id="tag" placeholder="Longitude" disabled={readOnly} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="button"
                onClick={() => setMapModalOpen(true)}
                disabled={readOnly}
                className="md:mt-7.5"
              >
                {point?.id ? 'Editar no Mapa' : 'Obter do Mapa'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="region"
                render={({ field }) => (
                  <FormItem>
                    <Label>Região</Label>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? ''}
                      disabled={readOnly}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecionar região" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {baseRegionOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="public_place"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Logradouro</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Av. Exemplo"
                        disabled={readOnly}
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="123"
                        disabled={readOnly}
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="neighborhood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bairro</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Centro"
                        disabled={readOnly}
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="postal_code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CEP</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="86000-000"
                        disabled={readOnly}
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value?.toString() ?? ''}
                      disabled={readOnly}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecionar estado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {states.map((state) => (
                          <SelectItem key={state.value} value={state.value}>
                            {state.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cidade</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value?.toString() ?? ''}
                      disabled={readOnly || !cities.length}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecionar cidade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city.value} value={city.value}>
                            {city.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="md:col-span-4">
                <FormField
                  control={form.control}
                  name="observation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Observação</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Detalhes adicionais..."
                          disabled={readOnly}
                          {...field}
                          value={field.value ?? ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <FormField
                control={form.control}
                name="group_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grupo</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value === '' ? undefined : parseInt(value, 10));
                      }}
                      value={field.value?.toString() ?? ''}
                      disabled={readOnly}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecionar grupo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {groupOptions?.length &&
                          groupOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {point && (
            <>
              <h3 className="text-base font-semibold border-b py-1 mt-6 mb-4">Componentes</h3>
              <DataTable<ComponentsProps>
                columns={columns}
                data={point?.components?.data || []}
                loading={isPending}
                noDataMessage="Nenhum dado disponível"
              />
            </>
          )}

          <FormActions
            readOnly={readOnly}
            isPending={isPending}
            cancelHref={ROUTES.PUBLIC_LIGHTING_POINTS}
            backHref={ROUTES.PUBLIC_LIGHTING_POINTS}
            editHref={ROUTES.PUBLIC_LIGHTING_POINTS_EDIT(point?.id ?? 0)}
          />
        </form>
      </Form>

      {/* Modal do Mapa */}
      {isMapModalOpen && (
        <Modal
          open={isMapModalOpen}
          onClose={() => setMapModalOpen(false)}
          title="Selecione a Localização no Mapa"
          size="xl"
          showCloseButton
          showCloseButtonText="Selecionar"
        >
          <LocationMap
            initialPosition={
              form.getValues('latitude') && form.getValues('longitude')
                ? [parseFloat(form.getValues('latitude')), parseFloat(form.getValues('longitude'))]
                : [-23.3105, -51.1628]
            }
            onLocationChange={handleLocationUpdate}
            readOnly={readOnly}
          />
        </Modal>
      )}
    </>
  );
}
