'use client';

import React, { useCallback, useEffect, useState, useTransition } from 'react';
import dynamic from 'next/dynamic';
import Modal from '~/components/Modal';
import Localization from './form-fields/localization';
import Identification from './form-fields/identification';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { ROUTES } from '~/configs/routes';
import { Group } from '~/interfaces/group';
import {
  ComponentsProps,
  LightingPoint,
  LightingPointFormData,
} from '~/interfaces/public-lighting-point';
import { BadgeCase } from '~/components/badge';
import { getGroupsAction } from '~/app/actions/group';
import { zodResolver } from '@hookform/resolvers/zod';
import { City, State } from '~/interfaces/state-city';
import { Form, LoadingSpinner } from '~/components/ui';
import { Column, DataTable } from '~/components/DataTable';
import { FormActions } from '~/components/form/FormActions';
import { listStatesOrCities } from '~/app/actions/states-cities';
import { buildSelectOptions } from '~/misc/build-select-options';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { getAddressFromCoordinates } from '~/app/actions/geo-localization';
import { basePointTypeOptions, baseRegionOptions } from '../helpers/select-options';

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
  const [groupOptions, setGroupOptions] = useState<DefaultSelectOptions[]>([]);
  const [isMapModalOpen, setMapModalOpen] = useState<boolean>(false);
  const [isSuperPoint, setIsSuperPoint] = useState<boolean>(false);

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

  const handleValueChange = useCallback(
    (field: keyof LightingPointFormData, value: LightingPointFormData[typeof field]) => {
      form.setValue(field, value, { shouldValidate: true });
    },
    [form],
  );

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
    handleValueChange('latitude', lat.toFixed(6));
    handleValueChange('longitude', lng.toFixed(6));

    // Inicia a transição para buscar o endereço sem bloquear a UI
    startTransition(async () => {
      const address = await getAddressFromCoordinates(lat, lng);

      if (address) {
        console.log(address);
        handleValueChange('public_place', address.road || '');
        handleValueChange('neighborhood', address.suburb || '');

        const cleanedPostcode = address.postcode ? address.postcode.replace(/\D/g, '') : '';
        handleValueChange('postal_code', cleanedPostcode ? Number(cleanedPostcode) : undefined);

        const foundState = states.find((s) => s.label === address.state);
        if (foundState && foundState.value !== '0') {
          const state_id = Number(foundState.value);
          handleValueChange('state_id', state_id);

          const foundCity = cities.find((c) => c.label === address.city);
          if (foundCity) {
            handleValueChange('city_id', Number(foundCity.value));
          }
        } else {
          handleValueChange('state_id', undefined);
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
        handleValueChange('city_id', point.city.id);
      }
    }
  }, [cities, point, form]);

  return (
    <>
      <Form {...form}>
        <form onSubmit={readOnly ? (e) => e.preventDefault() : form.handleSubmit(onSubmit)}>
          <Identification
            control={form.control}
            readOnly={readOnly}
            isSuperPoint={isSuperPoint}
            pointTypeOptions={basePointTypeOptions}
            setIsSuperPoint={setIsSuperPoint}
            handleValueChange={handleValueChange}
          />

          <Localization
            control={form.control}
            readOnly={readOnly}
            hasPoint={point?.id ? true : false}
            states={states}
            cities={cities}
            regions={baseRegionOptions}
            groups={groupOptions}
            setMapModalOpen={setMapModalOpen}
          />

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
