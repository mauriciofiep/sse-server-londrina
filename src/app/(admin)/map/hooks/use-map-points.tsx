import { useState, useCallback, useMemo } from 'react';
import { GroupListPoint } from '~/interfaces/group';
import { useGeoServerMap } from '~/hooks/use-geoserver-map';
import { GeoServerLayer } from '~/interfaces/geoserver-map';
import { MapFiltersProps } from '~/interfaces/map';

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

  const buildCQLFilter = useCallback((layerKey: string, filters: MapFiltersProps): string => {
    const conditions: string[] = [];

    switch (layerKey) {
      case 'vw_public_lighting_points':
        // Pontos de Iluminação
        if (filters.point_type && filters.point_type !== '0') {
          conditions.push(`point_type = '${filters.point_type}'`);
        }

        if (filters.group && filters.group !== '0') {
          conditions.push(`root_group_id = ${filters.group}`);
        }

        if (filters.point_region && filters.point_region !== '0') {
          conditions.push(`region = '${filters.point_region}'`);
        }

        if (filters.luminaire_model && filters.luminaire_model !== '0') {
          conditions.push(`luminaire_model_id = ${filters.luminaire_model}`);
        }

        if (filters.point_communication === 'WITH_RM') {
          conditions.push(`has_remote_management_module = true`);
        } else if (filters.point_communication === 'WITHOUT_RM') {
          conditions.push(`has_remote_management_module = false`);
        } else if (filters.point_communication === 'WITH_GW') {
          conditions.push(`has_gateway = true`);
        }
        break;

      case 'vw_anomaly_points':
        // Anomalias
        if (filters.anomaly_type && filters.anomaly_type !== '0') {
          conditions.push(`abnormality = ${filters.anomaly_type}`);
        }
        break;

      case 'vw_alert_points':
        // Alertas
        if (filters.alert_type && filters.alert_type !== '0') {
          conditions.push(`status = ${filters.alert_type}`);
        }
        break;

      case 'vw_occurrence_points':
        // Ocorrências
        if (filters.occurrence_status && filters.occurrence_status !== '0') {
          conditions.push(`status = ${filters.occurrence_status}`);
        }

        if (filters.occurrence_type && filters.occurrence_type !== '0') {
          conditions.push(`type = '${filters.occurrence_type}'`);
        }

        if (filters.occurrence_subtype && filters.occurrence_subtype !== '0') {
          conditions.push(`subtype = '${filters.occurrence_subtype}'`);
        }
        break;
    }

    return conditions.join(' AND ');
  }, []);

  // Estado para controlar quais layers estão ativas
  const [activeLayers, setActiveLayers] = useState<string[]>([]);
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
      .map((layer) => ({ ...layer, cqlFilter: buildCQLFilter(layer.key, appliedFilters) }));
  }, [allLayers, activeLayers, appliedFilters, buildCQLFilter]);

  const transformFeature = useCallback((feature: GeoJSON.Feature): GroupListPoint => {
    return { ...feature.properties } as GroupListPoint;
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
  };
};
