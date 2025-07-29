import { useCallback, useEffect, useMemo, useState } from 'react';

import { fetchPointsInPolygon } from '~/components/map/geoserver-map/utils/api';
import { GeoServerLayer } from '~/interfaces/geoserver-map';

export interface UseGeoServerMap<T> {
  layers: GeoServerLayer[];
  transformFeature?: (feature: GeoJSON.Feature) => T;
  onPointClick?: (feature: GeoJSON.Feature) => void;
  onPolygonChange?: (wkt: string) => void;
  onSelectionChange?: (points: GeoJSON.Feature[]) => void;
}

export interface UseGeoServerMapReturn<T> {
  // Estados básicos
  selectedPoints: Map<number, T>;
  pointsFromPolygon: T[];
  polygonFilterWKT: string;
  loading: boolean;
  error: string | null;

  // Handlers básicos
  handlePointClick: (feature: GeoJSON.Feature | null) => void;
  handlePolygonChange: (wwd: string) => void;
  layerDefinitions: GeoServerLayer[];

  // Métodos básicos de manipulação
  addPoint: (point: T) => void;
  removePoint: (pointId: number) => void;
  clearSelection: () => void;
  isPointSelected: (pointId: number) => boolean;
}

export const useGeoServerMap = <T extends { id: number }>({
  layers,
  onPointClick,
  onPolygonChange,
  onSelectionChange,
  transformFeature,
}: UseGeoServerMap<T>): UseGeoServerMapReturn<T> => {
  const stableTransformFeature = useCallback(
    (feature: GeoJSON.Feature): T => {
      if (transformFeature) {
        return transformFeature(feature);
      }
      return feature.properties as T;
    },
    [transformFeature],
  );

  const [selectedPoints, setSelectedPoints] = useState<Map<number, T>>(new Map());
  const [pointsFromPolygon, setPointsFromPolygon] = useState<T[]>([]);
  const [polygonFilterWKT, setPolygonFilterWKT] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const addPoint = useCallback((point: T) => {
    setSelectedPoints((prev) => {
      const newMap = new Map(prev);
      newMap.set(point.id, point);
      return newMap;
    });
  }, []);

  const removePoint = useCallback((pointId: number) => {
    setSelectedPoints((prev) => {
      const newMap = new Map(prev);
      newMap.delete(pointId);
      return newMap;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedPoints(new Map());
    setPolygonFilterWKT('');
    setPointsFromPolygon([]);
  }, []);

  const isPointSelected = useCallback(
    (pointId: number) => {
      return selectedPoints.has(pointId);
    },
    [selectedPoints],
  );

  const handlePointClick = useCallback(
    (feature: GeoJSON.Feature | null) => {
      if (!feature?.properties?.id) return;

      const point = stableTransformFeature(feature);

      // Lógica de seleção (toggle)
      setSelectedPoints((prevSelectedPoints) => {
        const newMap = new Map(prevSelectedPoints);
        if (newMap.has(point.id)) {
          newMap.delete(point.id);
        } else {
          newMap.set(point.id, point);
        }
        return newMap;
      });

      // Callback customizado (disparado após a lógica de seleção interna)
      if (onPointClick) {
        onPointClick(feature);
      }
    },
    [stableTransformFeature, onPointClick],
  );

  const handlePolygonChange = useCallback(
    (wkt: string) => {
      setPolygonFilterWKT(wkt);

      // Custom callback
      if (onPolygonChange) {
        onPolygonChange(wkt);
      }
    },
    [onPolygonChange],
  );

  const layerDefinitions = useMemo(() => {
    return layers.map((layer) => ({ ...layer, order: layer.order ?? 1 }));
  }, [layers]);

  useEffect(() => {
    const loadPolygonPoints = async () => {
      if (!polygonFilterWKT) {
        setPointsFromPolygon([]);
        return;
      }

      const clickableLayer = layers.find((layer) => layer.clickable);
      if (!clickableLayer) {
        setPointsFromPolygon([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const rawPoints = await fetchPointsInPolygon({
          wkt: polygonFilterWKT,
          layer: clickableLayer.typeName,
          geometryField: clickableLayer.geometryField,
          srid: clickableLayer.srid,
          cqlFilter: clickableLayer.cqlFilter,
        });

        const transformedPoints = rawPoints.map(stableTransformFeature);

        setPointsFromPolygon(transformedPoints);
        if (onSelectionChange) {
          // onSelectionChange(transformedPoints);
          onSelectionChange(rawPoints);
        }
      } catch (err) {
        console.error('Erro ao carregar pontos do polígono:', err);
        setError(err instanceof Error ? err.message : 'Erro ao carregar pontos do polígono.');
        setPointsFromPolygon([]);
      } finally {
        setLoading(false);
      }
    };

    loadPolygonPoints();
  }, [polygonFilterWKT, layers, stableTransformFeature, onSelectionChange]);

  return {
    // State
    selectedPoints,
    pointsFromPolygon,
    polygonFilterWKT,
    loading,
    error,

    // Handlers
    handlePointClick,
    handlePolygonChange,

    // Layer definitions
    layerDefinitions,

    // Métodos
    addPoint,
    removePoint,
    clearSelection,
    isPointSelected,
  };
};
