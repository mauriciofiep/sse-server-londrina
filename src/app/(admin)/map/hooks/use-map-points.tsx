import { useCallback, useMemo, useState } from 'react';
import { useGeoServerMap } from '~/hooks/use-geoserver-map';
import { GeoServerLayer } from '~/interfaces/geoserver-map';
import { MapFiltersProps } from '~/interfaces/map';
import { buildCQLFilter, getDefaultLayers } from '../helpers/helpers';

interface MapPoint extends GeoJSON.Feature {
  id: number;
  [key: string]: unknown;
}
export const useMapPoints = ({ showTags = false }: { showTags: boolean }) => {
  // Definição de todas as layers disponíveis
  const allLayers = useMemo(() => getDefaultLayers(), []);

  // Estado para controlar quais layers estão ativas
  const [activeLayers, setActiveLayers] = useState<string[]>(() => {
    return allLayers.filter((layer) => layer.checked).map((layer) => layer.key);
  });
  // Estados para os filtros
  const [appliedFilters, setAppliedFilters] = useState<MapFiltersProps>({
    alert_type: undefined,
    anomaly_type: undefined,
    occurrence_type: undefined,
    occurrence_subtype: undefined,
    occurrence_status: undefined,
    point_type: undefined,
    point_region: undefined,
    luminaire_model: undefined,
    group: undefined,
    point_communication: undefined,
  });

  const [showModalActions, setShowModalActions] = useState<boolean>(false);
  const [pointsSelection, setPointsSelection] = useState<MapPoint[] | null>(null);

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

  // Filtra apenas as layers ativas e passa
  const activeLayerDefinitions: GeoServerLayer[] = useMemo(() => {
    return allLayers
      .filter((layer) => activeLayers.includes(layer.key))
      .map((layer) => ({
        ...layer,
        style: showTags ? `${layer.style}_tags` : layer.style,
        cqlFilter: buildCQLFilter(layer.key, appliedFilters),
      }));
  }, [allLayers, activeLayers, showTags, appliedFilters]);

  // const transformFeature = useCallback(transformGeoJSONFeature, []);

  const customPointClick = useCallback((feature: GeoJSON.Feature) => {
    if (feature) {
      console.log('Clique ponto', feature);
      setShowModalActions(true);
      setPointsSelection([feature] as MapPoint[]);
    }
  }, []);

  const handleSelectionChange = useCallback((points: GeoJSON.Feature[]) => {
    if (points) {
      console.log('Seleção múltipla:', points);
      setShowModalActions(true);
      setPointsSelection(points as MapPoint[]);
    }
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
  } = useGeoServerMap<MapPoint>({
    layers: activeLayerDefinitions,
    onPointClick: customPointClick,
    onSelectionChange: handleSelectionChange,
  });

  const selectedPoints = useMemo(() => {
    const finalPointsMap = new Map<number, GeoJSON.Feature>();
    manuallyAddedPoints.forEach((p) => finalPointsMap.set(p?.properties?.id, p));
    pointsFromPolygon.forEach((p) => finalPointsMap.set(p?.properties?.id, p));
    return Array.from(finalPointsMap.values());
  }, [manuallyAddedPoints, pointsFromPolygon]);

  return {
    selectedPoints,
    setAppliedFilters,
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

    // Modal Actions
    showModalActions,
    setShowModalActions,
    pointsSelection,
  };
};
