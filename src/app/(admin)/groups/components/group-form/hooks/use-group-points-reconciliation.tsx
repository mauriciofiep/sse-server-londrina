import { useState, useEffect, useCallback, useMemo } from 'react';

import { GroupListPoint, Group, GroupFormData } from '~/interfaces/group';
import { extractInitialPoints } from '../group-form-helpers';
import { fetchPointsInPolygon } from '~/app/actions/geoserver-map';

interface UseGroupPointsReconciliationProps {
  initialGroupProp?: Group;
  setValue: (
    field: keyof GroupFormData,
    value: GroupFormData[keyof GroupFormData],
    options?: { shouldValidate?: boolean; shouldDirty?: boolean },
  ) => void;
}

export const useGroupPointsReconciliation = ({
  initialGroupProp,
  setValue,
}: UseGroupPointsReconciliationProps) => {
  const LAYER_NAME = 'cml_londrina:vw_group_public_lighting_points';
  const [initialPoints, setInitialPoints] = useState<GroupListPoint[]>([]);
  const [manuallyAddedPoints, setManuallyAddedPoints] = useState<Map<number, GroupListPoint>>(
    new Map(),
  );
  const [manuallyRemovedPoints, setManuallyRemovedPoints] = useState<Map<number, GroupListPoint>>(
    new Map(),
  );
  const [pointsFromPolygon, setPointsFromPolygon] = useState<GroupListPoint[]>([]);

  const [polygonFilterWKT, setPolygonFilterWKT] = useState<string>('');

  useEffect(() => {
    if (initialGroupProp) {
      const points = extractInitialPoints(initialGroupProp);
      setInitialPoints(points);
      setManuallyAddedPoints(new Map());
      setManuallyRemovedPoints(new Map());
      setPolygonFilterWKT('');
    }
  }, [initialGroupProp]);

  const handlePointClick = useCallback(
    (feature: GeoJSON.Feature | null) => {
      if (!feature?.properties?.id || typeof feature.properties.id !== 'number') return;

      const point: GroupListPoint = {
        id: feature.properties.id,
        tag: feature.properties.tag,
      };
      const currentGroupId = initialGroupProp?.id;

      if (feature.properties.group_id === currentGroupId) {
        setManuallyRemovedPoints((prev) => {
          const newMap = new Map(prev);
          if (newMap.has(point.id)) {
            newMap.delete(point.id);
          } else {
            newMap.set(point.id, point);
          }
          return newMap;
        });
      } else {
        setManuallyAddedPoints((prev) => {
          const newMap = new Map(prev);
          if (newMap.has(point.id)) {
            newMap.delete(point.id);
          } else {
            newMap.set(point.id, point);
          }
          return newMap;
        });
      }
    },
    [initialGroupProp],
  );

  const handlePolygonChange = useCallback((wkt: string) => {
    setPolygonFilterWKT(wkt);
  }, []);

  const selectedPoints = useMemo(() => {
    const finalPointsMap = new Map<number, GroupListPoint>();

    initialPoints.forEach((p) => finalPointsMap.set(p.id, p));
    manuallyAddedPoints.forEach((p) => finalPointsMap.set(p.id, p));
    manuallyRemovedPoints.forEach((p) => finalPointsMap.delete(p.id));
    pointsFromPolygon.forEach((p) => finalPointsMap.set(p.id, p));

    return Array.from(finalPointsMap.values());
  }, [initialPoints, manuallyAddedPoints, manuallyRemovedPoints, pointsFromPolygon]);

  const layerDefinitions = useMemo(() => {
    const viewParams: Record<string, unknown> = {
      group: initialGroupProp?.id === -1 ? null : initialGroupProp?.id,
      selected_point: Array.from(manuallyAddedPoints.keys()).join('|'),
      removed_point: Array.from(manuallyRemovedPoints.keys()).join('|'),
      intersect_geom: polygonFilterWKT,
    };

    Object.keys(viewParams).forEach((key) => !viewParams[key] && delete viewParams[key]);

    return [
      {
        key: 'group-points-layer',
        typeName: LAYER_NAME,
        style: 'point_group',
        name: 'Pontos de Iluminação Pública',
        isClickable: true,
        viewParams,
        zIndex: 1,
      },
    ];
  }, [initialGroupProp, manuallyAddedPoints, manuallyRemovedPoints, polygonFilterWKT]);

  useEffect(() => {
    const fetchPolygonPoints = async () => {
      if (!polygonFilterWKT) {
        setPointsFromPolygon([]);
        return;
      }

      try {
        const pointsPolygon = await fetchPointsInPolygon<GroupListPoint>({
          wkt: polygonFilterWKT,
          layer: LAYER_NAME,
        });
        setPointsFromPolygon(pointsPolygon);
      } catch (error) {
        console.error('Erro ao buscar pontos do polígono:', error);
      }
    };

    fetchPolygonPoints();
  }, [polygonFilterWKT]);

  useEffect(() => {
    const reconciledMap = new Map<number, GroupListPoint>();

    initialPoints.forEach((p) => reconciledMap.set(p.id, p));
    pointsFromPolygon.forEach((p) => reconciledMap.set(p.id, p));
    manuallyAddedPoints.forEach((p) => reconciledMap.set(p.id, p));
    manuallyRemovedPoints.forEach((p) => reconciledMap.delete(p.id));

    const finalPointList = Array.from(reconciledMap.values());

    setValue(
      'public_lighting_points',
      finalPointList.map((p) => p.id),
      { shouldValidate: true, shouldDirty: true },
    );
  }, [initialPoints, manuallyAddedPoints, manuallyRemovedPoints, pointsFromPolygon, setValue]);

  return {
    selectedPoints,
    handlePointClick,
    handlePolygonChange,
    layerDefinitions,
  };
};
