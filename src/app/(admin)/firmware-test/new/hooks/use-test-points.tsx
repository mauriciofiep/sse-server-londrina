import { useCallback, useEffect, useMemo } from 'react';
import { useGeoServerMap } from '~/hooks/use-geoserver-map';
import { GeoServerLayer } from '~/interfaces/geoserver-map';
import { FirmwareTestFormData } from '~/validations/firmware';

interface TestPoint {
  id: number;
  tag: string;
}

interface UseFirmwareTestPointsProps {
  pointType: string;
  maxPoints: number;
  setValue: (
    field: keyof FirmwareTestFormData,
    value: FirmwareTestFormData[keyof FirmwareTestFormData],
    options?: { shouldValidate?: boolean; shouldDirty?: boolean },
  ) => void;
}

export const useTestPoints = ({ pointType, maxPoints, setValue }: UseFirmwareTestPointsProps) => {
  const layers = useMemo<GeoServerLayer[]>(
    () => [
      {
        key: 'firmware-test-points-layer',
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
      if (!feature?.properties?.id) return;

      // Verifica se o tipo do ponto corresponde ao tipo selecionado no formulário
      if (pointType && feature.properties.type !== pointType) {
        console.warn('Tipo de ponto não corresponde ao selecionado no formulário');
        return;
      }
    },
    [pointType],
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
  } = useGeoServerMap<TestPoint>({
    layers,
    transformFeature,
    onPointClick,
  });

  // Layer definitions com viewParams específicos para teste de firmware
  const layerDefinitions = useMemo(() => {
    const viewParams: Record<string, unknown> = {
      selected_point: Array.from(listPoints.keys()).join('|'),
      intersect_geom: polygonFilterWKT,
      point_type: pointType || null,
    };

    return layerConfig.map((layer) => ({
      ...layer,
      viewParams,
    }));
  }, [layerConfig, polygonFilterWKT, listPoints, pointType]);

  // Pontos selecionados finais (combinando cliques individuais e polígono)
  const selectedPoints = useMemo(() => {
    const reconciledMap = new Map<string, TestPoint>();

    // Adiciona pontos selecionados individualmente
    listPoints.forEach((p) => reconciledMap.set(String(p.id), p));

    // Adiciona pontos do polígono
    pointsFromPolygon.forEach((p) => reconciledMap.set(String(p.id), p));

    return Array.from(reconciledMap.values());
  }, [listPoints, pointsFromPolygon]);

  // Sincronizar com formulário
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const pointIds = selectedPoints.map((p) => String(p.id));

      setValue('selected_points', pointIds, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue('qtd_selected', selectedPoints.length, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }, 10);

    return () => clearTimeout(timeoutId);
  }, [selectedPoints, setValue]);

  // Verificar limite de pontos
  const canSelectMorePoints = selectedPoints.length < maxPoints;
  const isAtMaxCapacity = selectedPoints.length >= maxPoints;

  return {
    // Dados principais
    selectedPoints,
    selectedCount: selectedPoints.length,
    maxPoints,
    canSelectMorePoints,
    isAtMaxCapacity,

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
