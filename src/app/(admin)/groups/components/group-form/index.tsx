'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

import { useForm } from 'react-hook-form';
import { ROUTES } from '~/configs/routes';
import { useRouter } from 'next/navigation';
import { Column } from '~/components/DataTable';
import { zodResolver } from '@hookform/resolvers/zod';
import { groupFormSchema } from '~/validations/groups';
import { FormActions } from './components/group-form-action';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { GroupPointsList } from './components/group-point-list';
import { GroupFormFields } from './components/group-form-fields';
import { useGroupList } from '../../contexts/group-list-context';
import { useGroupDetail } from '../../contexts/group-detail-context';
import { FormAndMapContainer } from './components/group-form-container';
import { Group, GroupFormData, GroupFormMode, GroupListPoint } from '~/interfaces/group';
import { GeoJsonFeature } from '~/interfaces/geojson-map';

const GroupMap = dynamic(() => import('../group-map'), {
  ssr: false,
});

interface GroupFormProps {
  type?: GroupFormMode;
  group?: Group;
}

const GroupForm = ({ type = GroupFormMode.LIST, group }: GroupFormProps) => {
  const initialCenter: [number, number] = [-23.3105, -51.1629];
  const router = useRouter();

  const [selectedPoint, setSelectedPoint] = useState<GroupListPoint[]>([]);

  const {
    geoJsonData,
    operatingModes,
    telemanagements,
    refresh: refreshGroupList,
  } = useGroupList();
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
      group_id: '',
      operating_mode: undefined,
      telemanagement_parameter: undefined,
      public_lighting_points: [],
    },
  });

  const handleValueChange = useCallback(
    (field: keyof GroupFormData, value: unknown) => {
      setValue(field, value as never);
    },
    [setValue],
  );

  const handleAction = async () => {
    if (type === GroupFormMode.VIEW) {
      router.push(ROUTES.GROUPS_EDIT(group?.id as number));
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
  };

  const columns: Column<GroupListPoint>[] = [
    {
      key: 'tag',
      header: 'Etiquetas dos pontos IP',
      render: (item) => item.tag,
    },
  ];

  const handleAddPoints = (features: GeoJsonFeature[]) => {
    console.log('o que chega?', features);
    const newPoints: GroupListPoint[] = features
      .filter(
        (feature) =>
          feature.properties.point_id !== undefined && feature.properties.tag !== undefined,
      )
      .map((feature) => ({
        id: feature.properties.point_id!,
        tag: feature.properties.tag, // Garante que tag seja number
      }));

    setSelectedPoint((prev) => {
      const prevIds = new Set(prev.map((p) => p.id));
      const uniquePoints = newPoints.filter((p) => !prevIds.has(p.id));
      return uniquePoints.length > 0 ? [...prev, ...uniquePoints] : prev;
    });

    const newPointIds = newPoints.map((point) => point.id);
    const currentFormPointIds: number[] = getValues('public_lighting_points') || [];

    const combinedIds = Array.from(new Set([...currentFormPointIds, ...newPointIds]));
    setValue('public_lighting_points', combinedIds, { shouldValidate: true, shouldDirty: true });
  };

  useEffect(() => {
    if (group) {
      const points: GroupListPoint[] =
        group.public_lighting_points
          ?.filter((point) => point.group_id === group.id)
          .map(({ id, tag }) => ({ id, tag })) // Aqui criamos o novo objeto
          .filter((point) => point.id) ?? [];

      setSelectedPoint(points);

      reset({
        name: group?.name ?? '',
        group_id: group?.group_id ?? '',
        operating_mode: group.operating_mode
          ? typeof group.operating_mode === 'object'
            ? group.operating_mode.id
            : Number(group.operating_mode)
          : undefined,
        telemanagement_parameter: group.telemanagement_parameter
          ? typeof group.telemanagement_parameter === 'object'
            ? group.telemanagement_parameter.id
            : Number(group.telemanagement_parameter)
          : undefined,
        public_lighting_points: points.map((point) => point.id),
      });
    }
  }, [group, reset]);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {type !== GroupFormMode.LIST && (
          <GroupPointsList points={selectedPoint ?? []} columns={columns} mode={type} />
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
          <GroupMap
            geoJsonData={geoJsonData}
            group={group!}
            initialCenter={initialCenter}
            type={type}
            onAddPointsToGroup={handleAddPoints}
          />
        </FormAndMapContainer>
      </div>

      {type !== GroupFormMode.LIST && (
        <FormActions
          type={type}
          cancelHref={ROUTES.GROUPS}
          editHref={ROUTES.GROUPS_EDIT(group?.id as number)}
          onSave={handleAction}
        />
      )}
    </>
  );
};

export default GroupForm;
