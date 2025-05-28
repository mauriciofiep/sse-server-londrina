// group-form-helpers.ts
import { Group, GroupListPoint, GroupPublicLightingPoint } from '~/interfaces/group';
import { GeoJsonFeature } from '~/interfaces/geojson-map';

/**
 * Estrutura dos dados extraídos de um ponto do GeoJSON.
 */
interface GeoJsonSourceData {
  latitude: string;
  longitude: string;
  tag?: number | string;
  point_type?: string;
  geoJsonOriginalGroupId?: number;
}

/**
 * Estrutura dos dados de GeoJSON agrupados por camada.
 */
type GeoJsonData = Record<string, { features: GeoJsonFeature[] }>;

/**
 * Extrai os pontos de iluminação pública do grupo inicial,
 * filtrando apenas os pontos que pertencem ao grupo informado.
 *
 * @param group - O grupo de onde extrair os pontos.
 * @returns Lista de pontos (id e tag) pertencentes ao grupo.
 */
export const extractInitialPoints = (group?: Group): GroupListPoint[] => {
  if (!group) return [];
  return (
    group.public_lighting_points
      ?.filter((point) => point.group_id === group.id)
      .map(({ id, tag }) => ({ id, tag }))
      .filter((point) => point.id) ?? []
  );
};

/**
 * Cria um Map para acesso rápido aos dados dos pontos do grupo inicial,
 * indexando pelo id do ponto.
 *
 * @param group - O grupo de onde extrair os dados dos pontos.
 * @returns Map onde a chave é o id do ponto e o valor são os dados do ponto (exceto id).
 */
export const createInitialPointsDataMap = (group?: Group) => {
  const map = new Map<number, Omit<GroupPublicLightingPoint, 'id'>>();
  group?.public_lighting_points?.forEach((p) => {
    map.set(p.id, { ...p });
  });
  return map;
};

/**
 * Cria um Map para acesso rápido aos dados geoespaciais dos pontos do GeoJSON,
 * indexando pelo id do ponto.
 *
 * @param geoJson - Dados GeoJSON agrupados por camada.
 * @returns Map onde a chave é o id do ponto e o valor são os dados geoespaciais do ponto.
 */
export const createGeoJsonSourceDataMap = (geoJson?: GeoJsonData) => {
  const map = new Map<number, GeoJsonSourceData>();
  if (!geoJson) return map;
  for (const layerName in geoJson) {
    geoJson[layerName].features.forEach((feature) => {
      if (feature.properties?.point_id !== undefined && feature.geometry.type === 'Point') {
        map.set(feature.properties.point_id, {
          latitude: String(feature.geometry.coordinates[1]),
          longitude: String(feature.geometry.coordinates[0]),
          tag: feature.properties.tag,
          point_type: feature.properties.point_type,
          geoJsonOriginalGroupId: feature.properties.group,
        });
      }
    });
  }
  return map;
};

/**
 * Constrói a lista de pontos de iluminação pública a partir dos dados do formulário,
 * dados do grupo inicial, dados do GeoJSON e pontos selecionados.
 *
 * A lógica de preenchimento dos campos segue a seguinte prioridade:
 * - Para cada campo, prioriza-se o valor do grupo inicial, depois do GeoJSON, e por fim dos pontos selecionados.
 * - O campo group_id pode ser undefined para novos grupos.
 *
 * @param pointIds - Conjunto de IDs dos pontos presentes no formulário.
 * @param initialPointsData - Map dos dados dos pontos do grupo inicial.
 * @param geoJsonSourceData - Map dos dados dos pontos do GeoJSON.
 * @param selectedPoints - Lista de pontos selecionados manualmente.
 * @param mainGroupId - ID do grupo principal (pode ser undefined para novo grupo).
 * @returns Lista de pontos de iluminação pública prontos para uso no mapa ou envio à API.
 */
export const buildPublicLightingPoints = (
  pointIds: Set<number>,
  initialPointsData: Map<number, Omit<GroupPublicLightingPoint, 'id'>>,
  geoJsonSourceData: Map<number, GeoJsonSourceData>,
  selectedPoints: GroupListPoint[],
  mainGroupId?: number,
): GroupPublicLightingPoint[] => {
  const points: GroupPublicLightingPoint[] = [];

  pointIds.forEach((pointId) => {
    const initialData = initialPointsData.get(pointId);
    const geoData = geoJsonSourceData.get(pointId);

    // Determinar tag
    let tag: number = 0;
    if (initialData?.tag !== undefined) {
      tag = Number(initialData.tag);
    } else if (geoData?.tag !== undefined) {
      tag = typeof geoData.tag === 'string' ? parseInt(geoData.tag, 10) : Number(geoData.tag);
    } else {
      const sp = selectedPoints.find((p) => p.id === pointId);
      tag = sp ? Number(sp.tag) : 0;
    }

    // Determinar grupo original
    let originalGroupId: number | undefined | null = undefined;
    if (initialData?.group_id !== undefined) {
      originalGroupId = initialData.group_id;
    } else if (geoData?.geoJsonOriginalGroupId !== undefined) {
      originalGroupId = geoData.geoJsonOriginalGroupId;
    }

    points.push({
      id: pointId,
      tag,
      latitude: initialData?.latitude || geoData?.latitude || '0',
      longitude: initialData?.longitude || geoData?.longitude || '0',
      point_type: initialData?.point_type || geoData?.point_type || '',
      is_risk_area_for_wining_theft: initialData?.is_risk_area_for_wining_theft || false,
      status: initialData?.status || 1,
      abnormality_label: initialData?.abnormality_label || '',
      group_id: mainGroupId as number,
      original_group_id: originalGroupId ?? undefined,
    });
  });

  return points;
};
