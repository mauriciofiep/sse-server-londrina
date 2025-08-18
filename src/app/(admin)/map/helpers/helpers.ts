/**
 * @fileoverview Helpers utilitários para o sistema de mapas
 *
 * Este módulo centraliza as funções auxiliares relacionadas ao gerenciamento de layers
 * do mapa, verificação de estados ativos e construção de filtros CQL para o GeoServer.
 *
 * ## Principais funcionalidades:
 * - Verificação de layers ativas
 * - Determinação de visibilidade de filtros
 * - Construção de queries CQL para filtros do GeoServer
 * - Mapeamento entre layers e componentes de filtro
 *
 */

import { CommunicationType, FeatureType, getLayerTypeName } from '~/constants/map';
import { GeoServerLayer } from '~/interfaces/geoserver-map';
import { MapFiltersProps } from '~/interfaces/map';
import { Profile } from '~/interfaces/profiles';
import { PlatformParameters } from '~/interfaces/parameters';
import { hasPermission } from '~/misc/permissions';

/**
 * Interface que define o mapeamento entre layers do GeoServer e seus componentes de filtro
 */
export interface LayerFilterMapping {
  /** Chave única da layer no GeoServer (ex: 'vw_public_lighting_points') */
  layerKey: string;
  /** Tipo do componente de filtro associado à layer */
  filterComponent: 'point' | 'alert' | 'anomaly' | 'occurrence';
  /** Nome amigável para exibição na interface */
  displayName: string;
}

/**
 * Mapeamento das layers do GeoServer com seus respectivos componentes de filtro.
 * Usado para determinar quais filtros devem ser exibidos baseado nas layers ativas.
 */
export const LAYER_FILTER_MAPPINGS: LayerFilterMapping[] = [
  { layerKey: FeatureType.LIGHTING_POINT, filterComponent: 'point', displayName: 'Pontos IP' },
  { layerKey: FeatureType.ALERT, filterComponent: 'alert', displayName: 'Alertas' },
  { layerKey: FeatureType.ANOMALY, filterComponent: 'anomaly', displayName: 'Anormalidades' },
  { layerKey: FeatureType.OCCURRENCE, filterComponent: 'occurrence', displayName: 'Ocorrências' },
];

/**
 * Verifica se uma layer específica está ativa/selecionada
 * @param layerKey - Chave única da layer (ex: 'vw_public_lighting_points')
 * @param activeLayers - Array de chaves das layers atualmente ativas
 * @returns true se a layer está ativa, false caso contrário
 *
 * @example
 * ```typescript
 * const isChecked = isLayerActive('vw_public_lighting_points', activeLayers);
 * ```
 */
export const isLayerActive = (layerKey: string, activeLayers: string[]): boolean => {
  return activeLayers.includes(layerKey);
};

/**
 * Determina se um componente de filtro deve ser exibido baseado nas layers ativas.
 * Consulta o mapeamento LAYER_FILTER_MAPPINGS para encontrar a layer correspondente.
 *
 * @param filterType - Tipo do filtro ('point' | 'alert' | 'anomaly' | 'occurrence')
 * @param activeLayers - Array de chaves das layers atualmente ativas
 * @returns true se o filtro deve ser mostrado, false caso contrário
 *
 * @example
 * ```typescript
 * // Exibir filtro de pontos apenas se a layer de pontos estiver ativa
 * {showFilter('point', activeLayers) && (
 *   <PointFilters filters={filters} setFilters={setFilters} />
 * )}
 * ```
 */
export const showFilter = (
  filterType: 'point' | 'alert' | 'anomaly' | 'occurrence',
  activeLayers: string[],
): boolean => {
  const mapping = LAYER_FILTER_MAPPINGS.find((m) => m.filterComponent === filterType);
  return mapping ? activeLayers.includes(mapping.layerKey) : false;
};

/**
 * Constrói filtro CQL (Common Query Language) para layers do GeoServer baseado no tipo de layer e filtros aplicados.
 *
 * Esta função processa diferentes tipos de filtros para cada layer específica e retorna uma string CQL
 * que será usada pelo GeoServer para filtrar os dados no servidor.
 *
 * @param layerKey - Chave única da layer (ex: 'vw_public_lighting_points')
 * @param filters - Objeto MapFiltersProps com os filtros aplicados pelo usuário
 * @returns String com condições CQL separadas por 'AND', ou string vazia se nenhum filtro aplicado
 *
 * @example
 * ```typescript
 * // Filtros para pontos de iluminação
 * const cqlFilter = buildCQLFilter('vw_public_lighting_points', {
 *   point_type: '1',
 *   group: '5',
 *   point_communication: 'WITH_RM'
 * });
 * // Resultado: "point_type = '1' AND root_group_id = 5 AND has_remote_management_module = true"
 * ```
 *
 * ## Filtros Suportados por Layer:
 *
 * ### vw_public_lighting_points (Pontos de Iluminação Pública)
 * - `point_type` → `point_type = 'valor'`
 * - `group` → `root_group_id = valor`
 * - `point_region` → `region = 'valor'`
 * - `luminaire_model` → `luminaire_model_id = valor`
 * - `point_communication`:
 *   - 'WITH_RM' → `has_remote_management_module = true`
 *   - 'WITHOUT_RM' → `has_remote_management_module = false`
 *   - 'WITH_GW' → `has_gateway = true`
 *
 * ### vw_anomaly_points (Pontos com Anomalias)
 * - `anomaly_type` → `abnormality = valor`
 *
 * ### vw_alert_points (Pontos com Alertas)
 * - `alert_type` → `status = valor`
 *
 * ### vw_occurrence_points (Pontos com Ocorrências)
 * - `occurrence_status` → `status = valor`
 * - `occurrence_type` → `type = 'valor'`
 * - `occurrence_subtype` → `subtype = 'valor'`
 *
 * @note Filtros com valor '0' são ignorados (considerados como "todos")
 * @note Esta função é pura e não produz efeitos colaterais
 */
export const buildCQLFilter = (layerKey: string, filters: MapFiltersProps): string => {
  const conditions: string[] = [];

  switch (layerKey) {
    case FeatureType.LIGHTING_POINT:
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

      if (filters.point_communication === CommunicationType.WITH_RM) {
        conditions.push(`has_remote_management_module = true`);
      } else if (filters.point_communication === CommunicationType.WITHOUT_RM) {
        conditions.push(`has_remote_management_module = false`);
      } else if (filters.point_communication === CommunicationType.WITH_GW) {
        conditions.push(`has_gateway = true`);
      }
      break;

    case FeatureType.ANOMALY:
      // Anomalias
      if (filters.anomaly_type && filters.anomaly_type !== '0') {
        conditions.push(`abnormality = ${filters.anomaly_type}`);
      }
      break;

    case FeatureType.ALERT:
      // Alertas
      if (filters.alert_type && filters.alert_type !== '0') {
        conditions.push(`status = ${filters.alert_type}`);
      }
      break;

    case FeatureType.OCCURRENCE:
      // Ocorrências
      if (filters.occurrence_status && filters.occurrence_status !== '0') {
        conditions.push(`status = ${filters.occurrence_status}`);
      }

      if (filters.occurrence_type && filters.occurrence_type !== '0') {
        conditions.push(`type = '${filters.occurrence_type}'`);
      }

      if (filters.occurrence_subtype && filters.occurrence_subtype !== '0') {
        conditions.push(`subtype = ${filters.occurrence_subtype}`);
      }
      break;
  }

  return conditions.join(' AND ');
};

/**
 * Retorna a configuração padrão de todas as layers disponíveis no mapa.
 * Esta função centraliza a definição das layers, facilitando manutenção e reutilização.
 *
 * @returns Array com a definição de todas as layers do sistema
 *
 * @example
 * ```typescript
 * const layers = getDefaultLayers();
 * const activeLayers = layers.filter(layer => layer.checked);
 * ```
 */
export const getDefaultLayers = (): GeoServerLayer[] => {
  return [
    {
      key: FeatureType.LIGHTING_POINT,
      typeName: getLayerTypeName(FeatureType.LIGHTING_POINT),
      style: 'public_lighting_style',
      name: 'Pontos IP',
      clickable: true,
      checked: true,
      order: 1,
      geometryField: 'geom',
      srid: 4326,
    },
    {
      key: FeatureType.ALERT,
      typeName: getLayerTypeName(FeatureType.ALERT),
      style: 'alert_points',
      name: 'Alertas',
      clickable: true,
      checked: true,
      order: 2,
      geometryField: 'geom',
      srid: 4326,
    },
    {
      key: FeatureType.OCCURRENCE,
      typeName: getLayerTypeName(FeatureType.OCCURRENCE),
      style: 'occurrence_points',
      name: 'Ocorrências',
      clickable: true,
      checked: false,
      order: 3,
      geometryField: 'geom',
      srid: 4326,
    },
    {
      key: FeatureType.ANOMALY,
      typeName: getLayerTypeName(FeatureType.ANOMALY),
      style: 'anomaly_points',
      name: 'Anormalidades',
      clickable: true,
      checked: true,
      order: 4,
      geometryField: 'location',
      srid: 4326,
    },
  ];
};

/**
 * Transforma uma feature GeoJSON em objeto GroupListPoint.
 * Esta função extrai as propriedades da feature e as converte para o tipo esperado.
 *
 * @param feature - Feature GeoJSON retornada pelo GeoServer
 * @returns Objeto GroupListPoint com as propriedades da feature
 *
 * @example
 * ```typescript
 * const point = transformGeoJSONFeature(geoJsonFeature);
 * console.log(point.id, point.name);
 * ```
 */
export const transformGeoJSONFeature = (feature: GeoJSON.Feature): GeoJSON.Feature => {
  return feature;
};

export const detectFeatureType = (featureId: string): string => {
  if (!featureId || typeof featureId !== 'string') return '';

  const [layerName] = featureId.split('.fid--');
  return layerName;
};

/**
 * Verifica se o usuário tem pelo menos uma das permissões requeridas
 * @param params Objeto com profile, permissions e requiredPermissions
 * @returns true se tem pelo menos uma permissão, false caso contrário
 */
export const hasRequiredPermissionMap = ({
  profile,
  permissions,
  requiredPermissions,
}: {
  profile: Profile | null;
  permissions: string[];
  requiredPermissions: string[];
}) => {
  if (!profile || !requiredPermissions || requiredPermissions.length === 0) return false;
  return requiredPermissions.some(
    (perm) => permissions.includes(perm) && hasPermission(profile, perm),
  );
};

/**
 * Filtra layers baseado nas permissões do usuário e parâmetros da plataforma
 * @param layers - Array de layers para filtrar
 * @param profile - Perfil do usuário
 * @param permissions - Permissões disponíveis no contexto
 * @param parameters - Parâmetros da plataforma
 * @returns Array de layers que o usuário tem permissão para ver
 */
export const filterLayersByPermissions = <T extends { key: string }>(
  layers: T[],
  profile: Profile | null,
  permissions: string[],
  parameters: PlatformParameters | null | undefined,
): T[] => {
  return layers.filter((layer) => {
    switch (layer.key) {
      case FeatureType.ALERT:
        return (
          parameters?.manage_alerts &&
          hasRequiredPermissionMap({
            profile,
            permissions,
            requiredPermissions: ['view_alert'],
          })
        );

      case FeatureType.ANOMALY:
        return (
          parameters?.manage_anomalies &&
          hasRequiredPermissionMap({
            profile,
            permissions,
            requiredPermissions: ['view_abnormalities'],
          })
        );

      case FeatureType.LIGHTING_POINT:
        return hasRequiredPermissionMap({
          profile,
          permissions,
          requiredPermissions: ['view_ip_point'],
        });

      case FeatureType.OCCURRENCE:
        return hasRequiredPermissionMap({
          profile,
          permissions,
          requiredPermissions: ['view_occurrences'],
        });

      default:
        return false; // Por segurança, oculta layers desconhecidas
    }
  });
};
