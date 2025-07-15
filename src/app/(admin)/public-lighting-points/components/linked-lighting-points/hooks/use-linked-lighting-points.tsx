import { useState, useEffect, useCallback, useMemo } from 'react';
import { LightingPoint } from '~/interfaces/public-lighting-point';
import { fetchPointsInPolygon } from '~/app/actions/geoserver-map';
import { listLinkedOrnamentalPoints } from '~/app/actions/public-lighting-points';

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
  // Estados para gestão de pontos
  const [linkedPoints, setLinkedPoints] = useState<LightingPoint[]>([]);
  const [manuallyAddedPoints, setManuallyAddedPoints] = useState<Map<number, LightingPoint>>(
    new Map(),
  );
  const [pointsToUnlink, setPointsToUnlink] = useState<Set<number>>(new Set());
  const [pointsFromPolygon, setPointsFromPolygon] = useState<LightingPoint[]>([]);
  const [polygonFilterWKT, setPolygonFilterWKT] = useState<string>('');

  // Estados para controle de UI
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingLinkedPoints, setLoadingLinkedPoints] = useState<boolean>(false);

  // Atualiza o componente pai quando os pontos mudam
  const updateFinalPoints = useCallback(
    (points: LightingPoint[]) => {
      onChangeLinkedPoints(points);
    },
    [onChangeLinkedPoints],
  );

  useEffect(() => {
    if (onChangePointsToUnlink) {
      onChangePointsToUnlink(Array.from(pointsToUnlink));
    }
  }, [pointsToUnlink, onChangePointsToUnlink]);

  // Carregar pontos já vinculados ao ponto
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

  // Limpar seleções quando o point_id mudar
  useEffect(() => {
    setManuallyAddedPoints(new Map());
    setPointsToUnlink(new Set());
    setPolygonFilterWKT('');
    setPointsFromPolygon([]);
    onChangeLinkedPoints([]);
  }, [onChangeLinkedPoints, point_id]);

  // Callback para clique em pontos no mapa (apenas pontos disponíveis)
  const handlePointClick = useCallback((feature: GeoJSON.Feature | null) => {
    if (!feature?.properties?.id || typeof feature.properties.id !== 'number') return;

    const point: LightingPoint = {
      ...feature.properties,
    } as LightingPoint;

    // Toggle: adiciona ou remove da lista de pontos selecionados manualmente
    setManuallyAddedPoints((prev) => {
      const newMap = new Map(prev);
      if (newMap.has(point.id)) {
        newMap.delete(point.id);
      } else {
        newMap.set(point.id, point);
      }
      return newMap;
    });
  }, []);

  // Callback para mudança de polígono
  const handlePolygonChange = useCallback((wkt: string) => {
    setPolygonFilterWKT(wkt);
  }, []);

  // Callback para remoção de pontos já vinculados
  const handleRemovePoint = useCallback(
    (pointId: number) => {
      // Verifica se o ponto foi adicionado manualmente nesta sessão
      if (manuallyAddedPoints.has(pointId)) {
        setManuallyAddedPoints((prev) => {
          const newMap = new Map(prev);
          newMap.delete(pointId);
          return newMap;
        });
        return;
      }

      // Verifica se o ponto foi adicionado manualmente nesta sessão pela seleção multipla
      const isFromPolygon = pointsFromPolygon.some((p) => p.id === pointId);
      if (isFromPolygon) {
        setPointsFromPolygon((prev) => prev.filter((p) => p.id !== pointId));
        return;
      }

      // Se for um ponto que possui parent_id, vai realizar a remoção do ponto
      const isLinkedPoint = linkedPoints.find((p) => p.id === pointId);
      if (isLinkedPoint) {
        setPointsToUnlink((prev) => {
          const newSet = new Set(prev);
          newSet.add(pointId);
          return newSet;
        });
      }
    },
    [linkedPoints, pointsFromPolygon, manuallyAddedPoints],
  );

  // Reconciliação final de pontos
  const finalPoints = useMemo(() => {
    const finalPointsMap = new Map<number, LightingPoint>();

    // Adiciona pontos já vinculados (exceto os marcados para desvinculação)
    linkedPoints
      .filter((p) => !pointsToUnlink.has(p.id))
      .forEach((p) => finalPointsMap.set(p.id, p));

    // Adiciona pontos do polígono
    pointsFromPolygon.forEach((p) => finalPointsMap.set(p.id, p));

    // Adiciona pontos selecionados manualmente
    manuallyAddedPoints.forEach((p) => finalPointsMap.set(p.id, p));

    // // Adiciona pontos já vinculados (carregados da API)
    // linkedPoints.forEach((p) => finalPointsMap.set(p.id, p));

    // // Adiciona pontos do polígono
    // pointsFromPolygon.forEach((p) => finalPointsMap.set(p.id, p));

    // // Adiciona pontos selecionados manualmente
    // manuallyAddedPoints.forEach((p) => finalPointsMap.set(p.id, p));

    // // Remove pontos marcados para remoção
    // manuallyRemovedPoints.forEach((p) => finalPointsMap.delete(p.id));

    // const finalArray = Array.from(finalPointsMap.values());
    // updateFinalPoints(finalArray);

    return Array.from(finalPointsMap.values());
  }, [linkedPoints, pointsFromPolygon, manuallyAddedPoints, pointsToUnlink]);

  useEffect(() => {
    updateFinalPoints(finalPoints);
  }, [finalPoints, updateFinalPoints]);

  // Definições de camadas para o GeoServer (apenas pontos disponíveis para vinculação)
  const layerDefinitions = useMemo(() => {
    const viewParams: Record<string, unknown> = {
      selected_point: Array.from(manuallyAddedPoints.keys()).join('|'),
      intersect_geom: polygonFilterWKT,
    };

    // Remove parâmetros vazios
    Object.keys(viewParams).forEach((key) => !viewParams[key] && delete viewParams[key]);

    return [
      {
        key: 'available-ornamental-points-layer',
        typeName: 'cml_londrina:vw_ornamental_linked_public_lighting_points',
        style: 'public_lighting_style',
        isClickable: true,
        viewParams,
      },
    ];
  }, [manuallyAddedPoints, polygonFilterWKT]);

  // Efeito para carregar pontos do polígono
  useEffect(() => {
    const loadPointsFromPolygon = async () => {
      if (!polygonFilterWKT) {
        setPointsFromPolygon([]);
        return;
      }

      setLoading(true);

      try {
        const points = await fetchPointsInPolygon<LightingPoint>({
          wkt: polygonFilterWKT,
          layer: layerDefinitions[0].typeName,
        });

        setPointsFromPolygon(points);
      } catch (err) {
        console.error('Erro ao carregar pontos do polígono:', err);
        setPointsFromPolygon([]);
      } finally {
        setLoading(false);
      }
    };

    loadPointsFromPolygon();
  }, [polygonFilterWKT, layerDefinitions]);

  return {
    finalPoints,
    loading: loading || loadingLinkedPoints,
    handlePointClick,
    handlePolygonChange,
    handleRemovePoint,
    layerDefinitions,
  };
};
