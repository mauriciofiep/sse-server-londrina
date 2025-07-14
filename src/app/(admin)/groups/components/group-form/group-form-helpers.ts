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
