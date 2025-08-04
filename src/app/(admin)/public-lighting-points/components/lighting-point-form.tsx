'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState, useTransition } from 'react';
import Modal from '~/components/Modal';
import Identification from './form-fields/identification';
import Localization from './form-fields/localization';
import OccurrenceLimits from './form-fields/ocurrence-limits';
import Components from './lighting-point-component';
import LinkedLightingPoints from './linked-lighting-points';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getAddressFromCoordinates } from '~/app/actions/geo-localization';
import { getGroupsAction } from '~/app/actions/group';
import {
  createLinkedOrnamentalPoints,
  deleteLinkedOrnamentalPoints,
} from '~/app/actions/public-lighting-points';
import { listStatesOrCities } from '~/app/actions/states-cities';
import { FormActions } from '~/components/form/FormActions';
import { Form, LoadingSpinner } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { isCommandPoint } from '~/constants/point';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { DefaultResponse } from '~/interfaces/api';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { Group } from '~/interfaces/group';
import { LightingPoint, LightingPointFormData } from '~/interfaces/public-lighting-point';
import { City, State } from '~/interfaces/state-city';
import { validateApiResponses } from '~/misc/api-error-handler';
import { buildSelectOptions } from '~/misc/build-select-options';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { PointComponentProvider } from '../contexts/public-lighting-point-component-context';
import { saveLightingPoint } from '../helpers/helpers';
import { SelectPointCoordinates } from '../helpers/point-coordinates-storage';
import { basePointTypeOptions, baseRegionOptions } from '../helpers/select-options';

const MapPositionDirectionPicker = dynamic(
  () => import('./form-components/map-position-direction-picker'),
  {
    ssr: false,
    loading: () => <LoadingSpinner />,
  },
);

interface LightingPointFormProps {
  point?: LightingPoint;
  schema: z.ZodSchema<unknown>;
  readOnly?: boolean;
  isCreateForm?: boolean;

  //Atributos para utilização na modal de visualização/edição do mapa
  isMapView?: boolean;
  onSuccess?: (data: LightingPointFormData, response: DefaultResponse<LightingPoint>) => void;
}

const DEFAULT_LAT = -23.3105;
const DEFAULT_LNG = -51.1628;

const parseOrDefault = (value: string | undefined, defaultValue: number): number => {
  const parsed = parseFloat(value ?? '');
  return isNaN(parsed) ? defaultValue : parsed;
};

export default function LightingPointForm({
  point,
  schema,
  readOnly = false,
  isCreateForm = false,
  isMapView = false,
  onSuccess,
}: LightingPointFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { showError, showSuccess } = useMessageDialog();

  const [cities, setCities] = useState<DefaultSelectOptions[]>([]);
  const [states, setStates] = useState<DefaultSelectOptions[]>([]);
  const [groupOptions, setGroupOptions] = useState<DefaultSelectOptions[]>([]);
  const [isMapModalOpen, setMapModalOpen] = useState<boolean>(false);
  const [isSuperPoint, setIsSuperPoint] = useState<boolean>(false);
  const [selectedOrnamentalPoints, setSelectedOrnamentalPoints] = useState<LightingPoint[]>([]);
  const [pointsToUnlink, setPointsToUnlink] = useState<number[]>([]);

  const form = useForm<LightingPointFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      tag: undefined,
      consumer_unit_code: null,
      point_type: '',
      photo_lighting_point: undefined,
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
      group_id: undefined,
      is_super: false,
      luminaires_count: undefined,
      off_power_min: undefined,
      off_power_max: undefined,
      on_power_min: undefined,
      on_power_max: undefined,
    },
  });

  const handleValueChange = useCallback(
    (field: keyof LightingPointFormData, value: LightingPointFormData[typeof field]) => {
      form.setValue(field, value, { shouldValidate: true });
    },
    [form],
  );

  const onSubmit = async (values: LightingPointFormData) => {
    if (readOnly) {
      return;
    }

    startTransition(async () => {
      try {
        const response = await saveLightingPoint(point, values);

        if (!response.success) {
          console.warn('Falha na resposta da API:', response);

          if (response.errors) {
            setFormErrorsFromApi(response.errors, form.setError);
          }

          showError('Erro', [response.error || 'Ocorreu um erro desconhecido.']);
          return;
        }

        if (point && isCommandPoint(point.point_type)) {
          // Persistir os dados dos pontos ornamentais que estão sendo vinculados ao ponto
          const data = selectedOrnamentalPoints
            .filter((point) => point.parent_id === null)
            .map((point) => point.id);

          if (data.length > 0) {
            const resLinked = await createLinkedOrnamentalPoints(point, data);

            if (!resLinked.success) {
              console.warn('Falha na resposta da API:', resLinked);

              showError('Erro', [resLinked.error || 'Ocorreu um erro desconhecido.']);
              return;
            }
          }

          // Persistir os pontos que serão desvinculados do ponto
          if (pointsToUnlink.length > 0) {
            const resUnLinked = await deleteLinkedOrnamentalPoints(point, pointsToUnlink);

            if (!resUnLinked.success) {
              console.warn('Falha na resposta da API:', resUnLinked);

              showError('Erro', [resUnLinked.error || 'Ocorreu um erro desconhecido.']);
              return;
            }
          }
        }

        if (onSuccess) {
          onSuccess(values, response);
          return;
        }
        showSuccess('Sucesso', [response.message || 'Ponto de iluminação salvo com sucesso.']);

        const id = response?.data?.id;

        if (id == null) {
          throw new Error('ID do ponto não foi retornado pela API.');
        }

        const isUpdate = point?.id && point.id !== 0;
        const redirectTo = isUpdate
          ? ROUTES.PUBLIC_LIGHTING_POINTS
          : ROUTES.PUBLIC_LIGHTING_POINTS_EDIT(id);

        router.push(redirectTo);
      } catch (error) {
        console.error('Erro no onSubmit:', error);
        showError('Erro', ['Falha ao processar os dados do ponto de iluminação.']);
      }
    });
  };

  useEffect(() => {
    startTransition(async () => {
      try {
        const [statesRes, groupRes] = await Promise.all([
          listStatesOrCities(),
          getGroupsAction({ per_page: 1000 }),
        ]);

        // Validação simples e direta
        validateApiResponses([statesRes, groupRes]);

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
  }, [showError]);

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
        tag: Number(point.tag) ?? undefined,
        consumer_unit_code: point.consumer_unit_code ?? null,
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
        group_id: point?.group_id ?? undefined,
        is_super: point.is_super ?? false,
        luminaires_count: point.luminaires_count ?? undefined,
        off_power_min: point.off_power_min ?? undefined,
        off_power_max: point.off_power_max ?? undefined,
        on_power_min: point.on_power_min ?? undefined,
        on_power_max: point.on_power_max ?? undefined,
      });

      setIsSuperPoint(point.is_super ?? false);
    }
  }, [point, form, states, fetchCities]);

  const handleLocationUpdate = useCallback(
    (lat: number, lng: number) => {
      handleValueChange('latitude', lat.toFixed(6));
      handleValueChange('longitude', lng.toFixed(6));

      // Inicia a transição para buscar o endereço sem bloquear a UI
      startTransition(async () => {
        const address = await getAddressFromCoordinates(lat, lng);

        if (address) {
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
    },
    [cities, handleValueChange, states],
  );

  const watchedStateId = form.watch('state_id');
  const pointType = form.watch('point_type');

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
  }, [cities, point, handleValueChange]);

  useEffect(() => {
    if (isCreateForm) {
      const coordinates = SelectPointCoordinates.get();
      if (coordinates) {
        handleLocationUpdate(coordinates.latitude, coordinates.longitude);
      }
    }
  }, [isCreateForm, handleLocationUpdate]);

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
            point_photo={point?.photo_lighting_point}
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

          {isCommandPoint(pointType) && (
            <>
              <OccurrenceLimits control={form.control} readOnly={readOnly} />
              <LinkedLightingPoints
                isPending={isPending}
                readOnly={readOnly}
                point_id={point?.id}
                onChangeLinkedPoints={setSelectedOrnamentalPoints}
                onChangePointsToUnlink={setPointsToUnlink}
              />
            </>
          )}

          {/* Listagem de componentes */}
          {point?.id && (
            <PointComponentProvider point_id={point.id}>
              <Components isPending={isPending} readOnly={readOnly} />
            </PointComponentProvider>
          )}

          {!isMapView && (
            <FormActions
              readOnly={readOnly}
              isPending={isPending}
              cancelHref={ROUTES.PUBLIC_LIGHTING_POINTS}
              backHref={ROUTES.PUBLIC_LIGHTING_POINTS}
              editHref={ROUTES.PUBLIC_LIGHTING_POINTS_EDIT(point?.id ?? 0)}
              submitLabel={isCreateForm ? 'Salvar e Continuar' : 'Salvar'}
            />
          )}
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
          <MapPositionDirectionPicker
            lat={parseOrDefault(form.getValues('latitude'), DEFAULT_LAT)}
            lng={parseOrDefault(form.getValues('longitude'), DEFAULT_LNG)}
            color={point?.representative_color ?? '#4c5046'}
            onChange={({ lat, lng }) => handleLocationUpdate(lat, lng)}
            readOnly={readOnly}
          />
        </Modal>
      )}
    </>
  );
}
