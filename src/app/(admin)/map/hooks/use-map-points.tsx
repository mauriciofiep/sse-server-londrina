import { useState, useEffect, useCallback, useMemo } from 'react';
import { GroupListPoint } from '~/interfaces/group';
import { fetchPointsInPolygon } from '~/app/actions/geoserver-map';

interface MapListPoints {
  [key: string]: unknown;
}

export const useMapPoints = () => {
  const [manuallyAddedPoints, setManuallyAddedPoints] = useState<Map<number, GroupListPoint>>(
    new Map(),
  );
  const [pointsFromPolygon, setPointsFromPolygon] = useState<MapListPoints[]>([]);
  const [polygonFilterWKT, setPolygonFilterWKT] = useState<string>('');

  // Definição de todas as layers disponíveis
  const allLayers = useMemo(
    () => [
      {
        key: 'vw_public_lighting_points',
        typeName: 'cml_londrina:vw_public_lighting_points',
        style: 'public_lighting_style',
        name: 'Pontos de Iluminação Pública',
        isClickable: true,
        checked: true,
        zIndex: 1, // Layer base - sempre por baixo
      },
      {
        key: 'vw_alert_points',
        typeName: 'cml_londrina:vw_alert_points',
        style: 'alert_points',
        name: 'Alertas',
        isClickable: true,
        checked: true,
        zIndex: 2, // Layer de alertas - sempre por cima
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
  const layerDefinitions = useMemo(
    () => allLayers.filter((layer) => activeLayers.includes(layer.key)),
    [allLayers, activeLayers],
  );

  useEffect(() => {
    setManuallyAddedPoints(new Map());
    setPolygonFilterWKT('');
  }, []);

  const handlePointClick = useCallback((feature: GeoJSON.Feature | null) => {
    if (!feature?.properties?.id || typeof feature.properties.id !== 'number') return;
    console.log('ponto', feature);
  }, []);

  const handlePolygonChange = useCallback((wkt: string) => {
    setPolygonFilterWKT(wkt);
  }, []);

  const selectedPoints = useMemo(() => {
    const finalPointsMap = new Map<number, GroupListPoint>();
    manuallyAddedPoints.forEach((p) => finalPointsMap.set(p.id, p));
    pointsFromPolygon.forEach((p) =>
      finalPointsMap.set(p.id as number, p as unknown as GroupListPoint),
    );
    return Array.from(finalPointsMap.values());
  }, [manuallyAddedPoints, pointsFromPolygon]);

  useEffect(() => {
    const reconcilePoints = async () => {
      try {
        // Só busca pontos se há layers ativas e há um polígono
        if (layerDefinitions.length === 0 || !polygonFilterWKT) {
          setPointsFromPolygon([]);
          return;
        }

        const pointsPolygon = await fetchPointsInPolygon<MapListPoints>({
          wkt: polygonFilterWKT,
          layer: layerDefinitions[0].typeName,
        });
        setPointsFromPolygon(pointsPolygon);

        const reconciledMap = new Map<number, MapListPoints>();
        pointsPolygon.forEach((p) => reconciledMap.set(p.id as number, p));
        manuallyAddedPoints.forEach((p) => reconciledMap.set(p.id, p as unknown as MapListPoints));
      } catch (error) {
        console.error('Erro ao reconciliar pontos:', error);
      }
    };

    reconcilePoints();
  }, [layerDefinitions, manuallyAddedPoints, polygonFilterWKT]);

  return {
    selectedPoints,
    handlePointClick,
    handlePolygonChange,
    layerDefinitions,
    allLayers,
    activeLayers,
    toggleLayer,
    setActiveLayerKeys,
  };
};
