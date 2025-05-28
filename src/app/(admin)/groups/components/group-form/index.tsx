'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';

import { useForm } from 'react-hook-form';
import { ROUTES } from '~/configs/routes';
import { useWatch } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Column } from '~/components/DataTable';
import { zodResolver } from '@hookform/resolvers/zod';
import { groupFormSchema } from '~/validations/groups';
import { GeoJsonFeature } from '~/interfaces/geojson-map';
import { FormActions } from './components/group-form-action';
import { setFormErrorsFromApi } from '~/misc/set-form-errors';
import { GroupPointsList } from './components/group-point-list';
import { GroupFormFields } from './components/group-form-fields';
import { useGroupList } from '../../contexts/group-list-context';
import { useGroupDetail } from '../../contexts/group-detail-context';
import { FormAndMapContainer } from './components/group-form-container';
import { Group, GroupFormData, GroupFormMode, GroupListPoint } from '~/interfaces/group';
import {
  buildPublicLightingPoints,
  createGeoJsonSourceDataMap,
  createInitialPointsDataMap,
  extractInitialPoints,
} from './group-form-helpers';

const GroupMap = dynamic(() => import('../group-map'), {
  ssr: false,
});

interface GroupFormProps {
  type?: GroupFormMode;
  group?: Group;
}

const GroupForm = ({ type = GroupFormMode.LIST, group: initialGroupProp }: GroupFormProps) => {
  const initialCenter: [number, number] = [-23.3105, -51.1629];
  const router = useRouter();

  const [selectedPoint, setSelectedPoint] = useState<GroupListPoint[]>([]);
  // Estado para o grupo efetivo que será passado ao mapa
  const [effectiveGroupForMap, setEffectiveGroupForMap] = useState<Group | undefined>(
    initialGroupProp,
  );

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
      group_id: undefined,
      operating_mode: undefined,
      telemanagement_parameter: undefined,
      public_lighting_points: [],
    },
  });

  // Observar 'public_lighting_points' do formulário para reatividade
  const watchedPublicLightingPoints: number[] | undefined = useWatch({
    control,
    name: 'public_lighting_points',
  });

  const handleValueChange = useCallback(
    (field: keyof GroupFormData, value: unknown) => {
      setValue(field, value as never);
    },
    [setValue],
  );

  const handleAction = async () => {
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
  };

  const columns: Column<GroupListPoint>[] = [
    {
      key: 'tag',
      header: 'Pontos IP',
      render: (item) => item.tag,
    },
  ];

  const handleAddPoints = (features: GeoJsonFeature[]) => {
    const newPoints: GroupListPoint[] = features
      .filter(
        (feature) =>
          feature.properties.point_id !== undefined && feature.properties.tag !== undefined,
      )
      .map((feature) => ({
        id: feature.properties.point_id!,
        tag: feature.properties.tag,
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

  const handleRemovePoint = useCallback(
    (pointIdToRemove: number) => {
      // Atualiza a tabela de pontos seleciondos
      setSelectedPoint((prevSelectedPoints) =>
        prevSelectedPoints.filter((point) => point.id !== pointIdToRemove),
      );

      // Atualizar o objeto do form para envio a api
      const currentFormPointIds: number[] = getValues('public_lighting_points') || [];
      const updatedFormPointIds = currentFormPointIds.filter((id) => id !== pointIdToRemove);
      setValue('public_lighting_points', updatedFormPointIds, {
        shouldValidate: true,
        shouldDirty: true,
      });
    },
    [getValues, setValue],
  );

  // useEffect para popular o formulário e selectedPoint quando initialGroupProp muda
  useEffect(() => {
    if (!initialGroupProp) return;

    const points: GroupListPoint[] = extractInitialPoints(initialGroupProp);
    setSelectedPoint(points);

    reset({
      name: initialGroupProp?.name ?? '',
      group_id: initialGroupProp?.group_id ?? undefined,
      operating_mode: initialGroupProp.operating_mode
        ? typeof initialGroupProp.operating_mode === 'object'
          ? initialGroupProp.operating_mode.id
          : Number(initialGroupProp.operating_mode)
        : undefined,
      telemanagement_parameter: initialGroupProp.telemanagement_parameter
        ? typeof initialGroupProp.telemanagement_parameter === 'object'
          ? initialGroupProp.telemanagement_parameter.id
          : Number(initialGroupProp.telemanagement_parameter)
        : undefined,
      public_lighting_points: points.map((point) => point.id),
    });
  }, [initialGroupProp, reset]);

  // useEffect(() => {
  //   const currentFormPointIds = new Set(watchedPublicLightingPoints || []);
  //   const mainGroupId = initialGroupProp?.id as number;
  //   const currentGroupName = getValues('name') || initialGroupProp?.name || '';

  //   // Mapear pontos do initialGroupProp para fácil acesso
  //   const initialPointsData = new Map<number, Omit<GroupPublicLightingPoint, 'id'>>();
  //   initialGroupProp?.public_lighting_points?.forEach((p) => {
  //     initialPointsData.set(p.id, { ...p });
  //   });

  //   // 2. Mapear pontos do geoJsonData para dados geoespaciais e group_id original (se não estiver em initialGroupProp)
  //   const geoJsonSourceData = new Map<
  //     number,
  //     {
  //       latitude: string;
  //       longitude: string;
  //       tag?: number;
  //       point_type?: string;
  //       geoJsonOriginalGroupId?: number;
  //     }
  //   >();

  //   if (geoJsonData) {
  //     for (const layerName in geoJsonData) {
  //       geoJsonData[layerName].features.forEach((feature) => {
  //         if (feature.properties?.point_id !== undefined && feature.geometry.type === 'Point') {
  //           geoJsonSourceData.set(feature.properties.point_id, {
  //             latitude: String(feature.geometry.coordinates[1]),
  //             longitude: String(feature.geometry.coordinates[0]),
  //             tag: feature.properties.tag as unknown as number,
  //             point_type: feature.properties.point_type as unknown as string,
  //             geoJsonOriginalGroupId: feature.properties.group as number | undefined,
  //           });
  //         }
  //       });
  //     }
  //   }

  //   const newPublicLightingPoints: GroupPublicLightingPoint[] = [];

  //   // Processar apenas os pontos que estão no formulário (currentFormPointIds)
  //   currentFormPointIds.forEach((pointId) => {
  //     const initialData = initialPointsData.get(pointId);
  //     const geoData = geoJsonSourceData.get(pointId);

  //     // Determinar tag
  //     let tag: number;
  //     if (initialData?.tag !== undefined) {
  //       tag = Number(initialData.tag);
  //     } else if (geoData?.tag !== undefined) {
  //       tag = typeof geoData.tag === 'string' ? parseInt(geoData.tag, 10) : Number(geoData.tag);
  //     } else {
  //       const sp = selectedPoint.find((p) => p.id === pointId);
  //       tag = sp ? Number(sp.tag) : 0;
  //     }

  //     // Determinar grupo original
  //     let originalGroupId: number | undefined | null;
  //     if (initialData?.group_id !== undefined) {
  //       originalGroupId = initialData.group_id;
  //     } else if (geoData?.geoJsonOriginalGroupId !== undefined) {
  //       originalGroupId = geoData.geoJsonOriginalGroupId;
  //     }

  //     newPublicLightingPoints.push({
  //       id: pointId,
  //       tag,
  //       latitude: initialData?.latitude || geoData?.latitude || '0',
  //       longitude: initialData?.longitude || geoData?.longitude || '0',
  //       point_type: initialData?.point_type || geoData?.point_type || '',
  //       is_risk_area_for_wining_theft: initialData?.is_risk_area_for_wining_theft || false,
  //       status: initialData?.status || 1,
  //       abnormality_label: initialData?.abnormality_label || '',
  //       group_id: mainGroupId, // Sempre pertence ao grupo principal quando está no formulário
  //       original_group_id: originalGroupId as number,
  //     });
  //   });

  //   setEffectiveGroupForMap({
  //     ...(initialGroupProp || { name: currentGroupName, id: undefined }),
  //     id: mainGroupId,
  //     name: currentGroupName,
  //     public_lighting_points: newPublicLightingPoints,
  //     group_id: initialGroupProp?.group_id || getValues('group_id') || null,
  //     operating_mode: initialGroupProp?.operating_mode || getValues('operating_mode'),
  //     telemanagement_parameter:
  //       initialGroupProp?.telemanagement_parameter || getValues('telemanagement_parameter'),
  //     sub_groups: initialGroupProp?.sub_groups || [],
  //   });
  // }, [watchedPublicLightingPoints, initialGroupProp, getValues, geoJsonData, selectedPoint]);

  const derivedData = useMemo(() => {
    const currentFormPointIds = new Set(watchedPublicLightingPoints || []);
    const mainGroupId = initialGroupProp?.id;
    const currentGroupName = getValues('name') || initialGroupProp?.name || '';

    const initialPointsData = createInitialPointsDataMap(initialGroupProp);
    const geoJsonSourceData = createGeoJsonSourceDataMap(geoJsonData);

    const publicLightingPoints = buildPublicLightingPoints(
      currentFormPointIds,
      initialPointsData,
      geoJsonSourceData,
      selectedPoint,
      mainGroupId,
    );

    return {
      mainGroupId,
      currentGroupName,
      publicLightingPoints,
    };
  }, [watchedPublicLightingPoints, initialGroupProp, geoJsonData, selectedPoint, getValues]);

  // Efeito para atualizar effectiveGroupForMap
  useEffect(() => {
    setEffectiveGroupForMap({
      ...(initialGroupProp || { name: derivedData.currentGroupName, id: undefined }),
      id: derivedData.mainGroupId ?? -1,
      name: derivedData.currentGroupName,
      public_lighting_points: derivedData.publicLightingPoints,
      group_id: initialGroupProp?.group_id || getValues('group_id') || null,
      operating_mode: initialGroupProp?.operating_mode || getValues('operating_mode'),
      telemanagement_parameter:
        initialGroupProp?.telemanagement_parameter || getValues('telemanagement_parameter'),
      sub_groups: initialGroupProp?.sub_groups || [],
    });
  }, [derivedData, initialGroupProp, getValues]);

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
            group={effectiveGroupForMap}
            initialCenter={initialCenter}
            type={type}
            onAddPointsToGroup={handleAddPoints}
            onRemovePointFromGroup={handleRemovePoint}
          />
        </FormAndMapContainer>
      </div>

      {type !== GroupFormMode.LIST && (
        <FormActions
          type={type}
          cancelHref={ROUTES.GROUPS}
          editHref={ROUTES.GROUPS_EDIT(initialGroupProp?.id as number)}
          onSave={handleAction}
        />
      )}
    </>
  );
};

export default GroupForm;
