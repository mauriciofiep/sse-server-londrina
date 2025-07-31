import { useCallback, useEffect, useMemo, useState } from 'react';
import { listLinkedOrnamentalPoints } from '~/app/actions/public-lighting-points';
import { useGeoServerMap } from '~/hooks/use-geoserver-map';
import { GeoServerLayer } from '~/interfaces/geoserver-map';
import { LightingPoint } from '~/interfaces/public-lighting-point';

interface UseLinkedLightingPointsProps {
  point_id: number | undefined;
  onChangeLinkedPoints: (points: LightingPoint[]) => void;
  onChangePointsToUnlink?: (pointIds: number[]) => void;
}

export const useLinkedLightingPoints = ({
  point_id,
  onChangeLinkedPoints,
  onChangePointsToUnlink,
}: UseLinkedLightingPointsProps) => {
  const [linkedPoints, setLinkedPoints] = useState<LightingPoint[]>([]);
  const [pointsToUnlink, setPointsToUnlink] = useState<Set<number>>(new Set());
  const [loadingLinkedPoints, setLoadingLinkedPoints] = useState<boolean>(false);

  const transformFeature = useCallback((feature: GeoJSON.Feature): LightingPoint => {
    return {
      ...feature.properties,
    } as LightingPoint;
  }, []);

  const layers: GeoServerLayer[] = useMemo(
    () => [
      {
        key: 'available-ornamental-points-layer',
        typeName: 'cml_londrina:vw_ornamental_linked_public_lighting_points',
        style: 'public_lighting_style',
        name: 'Pontos de Iluminação Pública',
        clickable: true,
        order: 1,
        geometryField: 'location',
        srid: 4326,
      },
    ],
    [],
  );

  const {
    selectedPoints: manuallyAddedPoints,
    pointsFromPolygon,
    polygonFilterWKT,
    loading,
    error,
    handlePointClick,
    handlePolygonChange,
    layerDefinitions: baseLayerDefinitions,
    addPoint,
    removePoint,
    clearSelection,
    isPointSelected,
  } = useGeoServerMap<LightingPoint>({
    layers,
    transformFeature,
  });

  useEffect(() => {
    if (onChangePointsToUnlink) {
      onChangePointsToUnlink(Array.from(pointsToUnlink));
    }
  }, [pointsToUnlink, onChangePointsToUnlink]);

  useEffect(() => {
    const loadLinkedPoints = async () => {
      if (!point_id) return;

      setLoadingLinkedPoints(true);

      try {
        const response = await listLinkedOrnamentalPoints(point_id);

        if (response.success && response.data) {
          setLinkedPoints(response.data);
        } else {
          setLinkedPoints([]);
        }
      } catch (err) {
        console.error('Erro ao carregar pontos vinculados:', err);
        setLinkedPoints([]);
      } finally {
        setLoadingLinkedPoints(false);
      }
    };

    loadLinkedPoints();
  }, [point_id]);

  useEffect(() => {
    clearSelection();
    setPointsToUnlink(new Set());
    onChangeLinkedPoints([]);
  }, [point_id, onChangeLinkedPoints, clearSelection]);

  const handleRemovePoint = useCallback(
    (pointId: number) => {
      if (manuallyAddedPoints.has(pointId)) {
        removePoint(pointId);
        return;
      }

      const isFromPolygon = pointsFromPolygon.some((p) => p.id === pointId);
      if (isFromPolygon) {
        return;
      }

      const isLinkedPoint = linkedPoints.find((p) => p.id === pointId);
      if (isLinkedPoint) {
        setPointsToUnlink((prev) => {
          const newSet = new Set(prev);
          newSet.add(pointId);
          return newSet;
        });
      }
    },
    [linkedPoints, pointsFromPolygon, manuallyAddedPoints, removePoint],
  );

  const finalPoints = useMemo(() => {
    const finalPointsMap = new Map<number, LightingPoint>();

    linkedPoints
      .filter((p) => !pointsToUnlink.has(p.id))
      .forEach((p) => finalPointsMap.set(p.id, p));

    pointsFromPolygon.forEach((p) => finalPointsMap.set(p.id, p));

    manuallyAddedPoints.forEach((p) => finalPointsMap.set(p.id, p));

    return Array.from(finalPointsMap.values());
  }, [linkedPoints, pointsFromPolygon, manuallyAddedPoints, pointsToUnlink]);

  useEffect(() => {
    onChangeLinkedPoints(finalPoints);
  }, [finalPoints, onChangeLinkedPoints]);

  const layerDefinitions = useMemo(() => {
    return baseLayerDefinitions.map((layer) => ({
      ...layer,
      viewParams: {
        selected_point: Array.from(manuallyAddedPoints.keys()).join('|'),
        intersect_geom: polygonFilterWKT,
      },
    }));
  }, [baseLayerDefinitions, manuallyAddedPoints, polygonFilterWKT]);

  return {
    finalPoints,
    loading: loading || loadingLinkedPoints,
    error,
    handlePointClick,
    handlePolygonChange,
    handleRemovePoint,
    layerDefinitions,
    isPointSelected,
    addPoint,
    removePoint,
    clearSelection,
  };
};
