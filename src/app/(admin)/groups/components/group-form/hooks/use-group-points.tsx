import { useCallback, useEffect, useMemo, useState } from 'react';
import { useGeoServerMap } from '~/hooks/use-geoserver-map';
import { GeoServerLayer } from '~/interfaces/geoserver-map';
import { Group, GroupFormData, GroupListPoint } from '~/interfaces/group';
import { extractInitialPoints } from '../group-form-helpers';

interface UseGroupPointsSimpleProps {
  initialGroupProp?: Group;
  setValue: (
    field: keyof GroupFormData,
    value: GroupFormData[keyof GroupFormData],
    options?: { shouldValidate?: boolean; shouldDirty?: boolean },
  ) => void;
}

export const useGroupPoints = ({ initialGroupProp, setValue }: UseGroupPointsSimpleProps) => {
  const [initialPoints, setInitialPoints] = useState<GroupListPoint[]>([]);
  const [manuallyRemovedPoints, setManuallyRemovedPoints] = useState<Map<number, GroupListPoint>>(
    new Map(),
  );

  const layers = useMemo<GeoServerLayer[]>(
    () => [
      {
        key: 'group-points-layer',
        typeName: 'cml_londrina:vw_group_public_lighting_points',
        style: 'point_group',
        name: 'Pontos de Iluminação Pública',
        clickable: true,
        order: 1,
        geometryField: 'location',
        srid: 4326,
      },
    ],
    [],
  );

  const transformFeature = useCallback(
    (feature: GeoJSON.Feature) => ({
      id: feature.properties?.id,
      tag: feature.properties?.tag,
    }),
    [],
  );

  const onPointClick = useCallback(
    (feature: GeoJSON.Feature) => {
      if (!feature?.properties?.id || typeof feature.properties.id !== 'number') return;

      const point: GroupListPoint = {
        id: feature.properties.id,
        tag: feature.properties.tag,
      };
      const currentGroupId = initialGroupProp?.id;

      // Se ponto pertence ao grupo atual, gerenciar remoção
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
      }
      // Para pontos de outros grupos, o hook base já gerencia a seleção
    },
    [initialGroupProp?.id],
  );

  // Hook base
  const {
    selectedPoints: listPoints,
    layerDefinitions: layerConfig,
    loading,
    error,
    polygonFilterWKT,
    pointsFromPolygon,
    clearSelection,
    handlePointClick,
    handlePolygonChange,
    isPointSelected,
  } = useGeoServerMap<GroupListPoint>({
    layers,
    transformFeature,
    onPointClick,
  });

  // Layer definitions com viewParams específicos para Groups
  const layerDefinitions = useMemo(() => {
    const viewParams: Record<string, unknown> = {
      group: initialGroupProp?.id === -1 ? null : initialGroupProp?.id,
      selected_point: Array.from(listPoints.keys()).join('|'),
      removed_point: Array.from(manuallyRemovedPoints.keys()).join('|'),
      intersect_geom: polygonFilterWKT,
      creation_mode: initialGroupProp?.id === -1,
    };

    return layerConfig.map((layer) => ({
      ...layer,
      viewParams,
    }));
  }, [layerConfig, polygonFilterWKT, listPoints, initialGroupProp?.id, manuallyRemovedPoints]);

  // Pontos finais reconciliados
  const selectedPoints = useMemo(() => {
    const reconciledMap = new Map<number, GroupListPoint>();

    // Adiciona pontos iniciais
    initialPoints.forEach((p) => reconciledMap.set(p.id, p));

    // Adiciona pontos selecionados
    listPoints.forEach((p) => reconciledMap.set(p.id, p));

    // Adiciona pontos do polígono
    pointsFromPolygon.forEach((p) => reconciledMap.set(p.id, p));

    // Remove pontos marcados para remoção
    manuallyRemovedPoints.forEach((p) => reconciledMap.delete(p.id));

    return Array.from(reconciledMap.values());
  }, [initialPoints, listPoints, pointsFromPolygon, manuallyRemovedPoints]);

  // Sincronizar com formulário (debounced para evitar loops)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setValue(
        'public_lighting_points',
        selectedPoints.map((p) => p.id),
        { shouldValidate: true, shouldDirty: true },
      );
    }, 10);

    return () => clearTimeout(timeoutId);
  }, [selectedPoints, setValue]);

  // Inicialização quando grupo muda
  useEffect(() => {
    if (initialGroupProp) {
      const points = extractInitialPoints(initialGroupProp);
      setInitialPoints(points);
      setManuallyRemovedPoints(new Map());
      clearSelection();
    }
  }, [initialGroupProp, clearSelection]);

  return {
    // Dados principais
    selectedPoints,
    initialPoints,
    manuallyRemovedPoints,

    // Handlers
    handlePointClick,
    handlePolygonChange,

    // Layer definitions com viewParams
    layerDefinitions,

    // Estados
    loading,
    error,
    polygonFilterWKT,

    // Métodos
    clearSelection,
    isPointSelected,
  };
};
