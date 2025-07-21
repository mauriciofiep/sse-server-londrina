import { useState, useCallback, useMemo } from 'react';
import { GroupListPoint } from '~/interfaces/group';
import { useGeoServerMap } from '~/hooks/use-geoserver-map';
import { GeoServerLayer } from '~/interfaces/geoserver-map';

export const useMapPoints = () => {
  // Definição de todas as layers disponíveis
  const allLayers = useMemo(
    () => [
      {
        key: 'vw_public_lighting_points',
        typeName: 'cml_londrina:vw_public_lighting_points',
        style: 'public_lighting_style',
        name: 'Pontos IP',
        clickable: true,
        checked: false,
        order: 1,
      },
      {
        key: 'vw_alert_points',
        typeName: 'cml_londrina:vw_alert_points',
        style: 'alert_points',
        name: 'Alertas',
        clickable: true,
        checked: false,
        order: 2,
      },
      {
        key: 'vw_occurrence_points',
        typeName: 'cml_londrina:vw_occurrence_points',
        style: 'alert_points',
        name: 'Ocorrências',
        clickable: true,
        checked: false,
        order: 3,
      },
      {
        key: 'vw_anomaly_points',
        typeName: 'cml_londrina:vw_anomaly_points',
        style: 'alert_points',
        name: 'Anormalidades',
        clickable: true,
        checked: false,
        order: 4,
      },
    ],
    [],
  );

  // Estado para controlar quais layers estão ativas
  const [activeLayers, setActiveLayers] = useState<string[]>(() =>
    allLayers.map((layer) => layer.key),
  );

  // Função para alternar uma layer
  const toggleLayer = useCallback((layerKey: string) => {
    setActiveLayers((prev) =>
      prev.includes(layerKey) ? prev.filter((key) => key !== layerKey) : [...prev, layerKey],
    );
  }, []);

  // Função para definir layers ativas
  const setActiveLayerKeys = useCallback((layerKeys: string[]) => {
    setActiveLayers(layerKeys);
  }, []);

  // Filtra apenas as layers ativas
  const activeLayerDefinitions: GeoServerLayer[] = useMemo(
    () => allLayers.filter((layer) => activeLayers.includes(layer.key)),
    [allLayers, activeLayers],
  );

  const transformFeature = useCallback((feature: GeoJSON.Feature): GroupListPoint => {
    return {
      ...feature.properties,
    } as GroupListPoint;
  }, []);

  const customPointClick = useCallback((feature: GeoJSON.Feature) => {
    console.log('ponto', feature);
  }, []);

  const {
    selectedPoints: manuallyAddedPoints,
    pointsFromPolygon,
    polygonFilterWKT,
    loading,
    error,
    handlePointClick,
    handlePolygonChange,
    layerDefinitions,
    addPoint,
    removePoint,
    clearSelection,
    isPointSelected,
  } = useGeoServerMap<GroupListPoint>({
    layers: activeLayerDefinitions,
    transformFeature,
    onPointClick: customPointClick,
  });

  const selectedPoints = useMemo(() => {
    const finalPointsMap = new Map<number, GroupListPoint>();
    manuallyAddedPoints.forEach((p) => finalPointsMap.set(p.id, p));
    pointsFromPolygon.forEach((p) => finalPointsMap.set(p.id, p));
    return Array.from(finalPointsMap.values());
  }, [manuallyAddedPoints, pointsFromPolygon]);

  return {
    selectedPoints,
    handlePointClick,
    handlePolygonChange,
    layerDefinitions,
    allLayers,
    activeLayers,
    toggleLayer,
    setActiveLayerKeys,
    loading,
    error,
    addPoint,
    removePoint,
    clearSelection,
    isPointSelected,
    polygonFilterWKT,
    manuallyAddedPoints,
    pointsFromPolygon,
  };
};
