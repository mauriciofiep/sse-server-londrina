'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import SpinnerPage from '~/components/custom/spinner-page';
import { Column } from '~/components/DataTable';
import { ROUTES } from '~/configs/routes';
import { Group, GroupFormData, GroupFormMode, GroupListPoint } from '~/interfaces/group';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { groupFormSchema } from '~/validations/groups';
import { useGroupDetail } from '../../contexts/group-detail-context';
import { useGroupList } from '../../contexts/group-list-context';
import { FormActions } from './components/group-form-action';
import { FormAndMapContainer } from './components/group-form-container';
import { GroupFormFields } from './components/group-form-fields';
import { GroupPointsList } from './components/group-point-list';
import { LegendMap } from './components/legend';
import { extractInitialPoints } from './group-form-helpers';
import { useGroupPoints } from './hooks/use-group-points';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), {
  ssr: false,
});

interface GroupFormProps {
  type?: GroupFormMode;
  group?: Group;
  loading?: boolean;
}

const GroupForm = ({
  type = GroupFormMode.LIST,
  group: initialGroupProp,
  loading = false,
}: GroupFormProps) => {
  const initialCenter: [number, number] = [-23.3105, -51.1629];
  const router = useRouter();

  const { operatingModes, telemanagements, refresh: refreshGroupList } = useGroupList();
  const { save } = useGroupDetail();

  const {
    register,
    setValue,
    trigger,
    reset,
    getValues,
    setError,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<GroupFormData>({
    resolver: zodResolver(groupFormSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      group_id: undefined,
      operating_mode: undefined,
      telemanagement_parameter_id: undefined,
      public_lighting_points: [],
      apply_telemanagement_parameters_for_subgroups: false,
      apply_operation_parameters_for_subgroups: false,
    },
  });

  const {
    selectedPoints,
    handlePointClick,
    handlePolygonChange,
    layerDefinitions,
    loading: hookLoading,
  } = useGroupPoints({ initialGroupProp, setValue });

  const handleValueChange = useCallback(
    (field: keyof GroupFormData, value: unknown) => {
      setValue(field, value as never);
    },
    [setValue],
  );

  const handleAction = useCallback(async () => {
    if (loading || hookLoading) return;

    if (type === GroupFormMode.VIEW) {
      router.push(ROUTES.GROUPS_EDIT(initialGroupProp?.id as number));
      return;
    }

    clearErrors();

    const valuesForm = getValues();
    const isValid = await trigger();
    if (!isValid) return;

    const result = await save(valuesForm);

    if (!result.success && result.validationErrors) {
      setFormErrorsFromApi(result.validationErrors, setError);
      return;
    }

    await refreshGroupList();
    router.push(ROUTES.GROUPS);
  }, [
    clearErrors,
    getValues,
    hookLoading,
    initialGroupProp?.id,
    loading,
    refreshGroupList,
    router,
    save,
    setError,
    trigger,
    type,
  ]);

  const isEditableMap = type === GroupFormMode.EDIT || type === GroupFormMode.CREATE;
  const isLoading = loading || hookLoading;

  const columns: Column<GroupListPoint>[] = [
    {
      key: 'tag',
      header: 'Pontos IP',
      render: (item) => item.tag,
    },
  ];

  useEffect(() => {
    if (!initialGroupProp) return;

    const points: GroupListPoint[] = extractInitialPoints(initialGroupProp);

    reset({
      name: initialGroupProp?.name ?? '',
      group_id: initialGroupProp?.group_id ?? undefined,
      operating_mode: initialGroupProp.operating_mode
        ? typeof initialGroupProp.operating_mode === 'object'
          ? initialGroupProp.operating_mode.id
          : Number(initialGroupProp.operating_mode)
        : undefined,
      telemanagement_parameter_id: initialGroupProp.telemanagement_parameter
        ? typeof initialGroupProp.telemanagement_parameter === 'object'
          ? initialGroupProp.telemanagement_parameter.id
          : Number(initialGroupProp.telemanagement_parameter)
        : undefined,
      public_lighting_points: points.map((point) => point.id),
      apply_telemanagement_parameters_for_subgroups:
        initialGroupProp.apply_telemanagement_parameters_for_subgroups ?? false,
      apply_operation_parameters_for_subgroups:
        initialGroupProp.apply_operation_parameters_for_subgroups ?? false,
    });
  }, [initialGroupProp, reset]);

  return (
    <div className="relative">
      {isLoading && <SpinnerPage />}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {type !== GroupFormMode.LIST && (
          <GroupPointsList points={selectedPoints ?? []} columns={columns} mode={type} />
        )}

        <FormAndMapContainer type={type}>
          {type !== GroupFormMode.LIST && (
            <GroupFormFields
              errors={errors}
              register={register}
              control={control}
              operatingModes={operatingModes}
              telemanagements={telemanagements}
              onValueChange={handleValueChange}
              mode={type}
            />
          )}
          <div className="bg-card rounded-lg border p-4 z-1">
            <GeoServerMap
              center={initialCenter}
              zoom={13}
              layerDefinitions={layerDefinitions}
              enableDrawing={isEditableMap}
              readOnly={!isEditableMap}
              onPointClick={handlePointClick}
              onPolygonChange={handlePolygonChange}
            />
            <LegendMap type={type} />
          </div>
        </FormAndMapContainer>
      </div>

      {type !== GroupFormMode.LIST && (
        <FormActions
          type={type}
          cancelHref={ROUTES.GROUPS}
          editHref={ROUTES.GROUPS_EDIT(initialGroupProp?.id as number)}
          onSave={handleAction}
          isLoading={isLoading}
        />
      )}
    </div>
  );
};

export default GroupForm;
