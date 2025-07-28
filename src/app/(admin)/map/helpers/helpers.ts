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

import { GeoServerLayer } from '~/interfaces/geoserver-map';
import { GroupListPoint } from '~/interfaces/group';
import { MapFiltersProps } from '~/interfaces/map';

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
  { layerKey: 'vw_public_lighting_points', filterComponent: 'point', displayName: 'Pontos IP' },
  { layerKey: 'vw_alert_points', filterComponent: 'alert', displayName: 'Alertas' },
  { layerKey: 'vw_anomaly_points', filterComponent: 'anomaly', displayName: 'Anormalidades' },
  { layerKey: 'vw_occurrence_points', filterComponent: 'occurrence', displayName: 'Ocorrências' },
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
        conditions.push(`subtype = ${filters.occurrence_subtype}`);
      }
      break;
  }

  return conditions.join(' AND ');
};

/**
 * Interface que define a estrutura de uma layer do mapa
 */
// export interface MapLayerDefinition {
//   /** Chave única da layer */
//   key: string;
//   /** Nome completo da layer no GeoServer */
//   typeName: string;
//   /** Nome do estilo aplicado à layer */
//   style: string;
//   /** Nome amigável para exibição */
//   name: string;
//   /** Se a layer permite cliques para interação */
//   clickable: boolean;
//   /** Se a layer deve estar ativa por padrão */
//   checked: boolean;
//   /** Ordem de exibição da layer */
//   order: number;
//   order: number;
// }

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
      key: 'vw_public_lighting_points',
      typeName: 'cml_londrina:vw_public_lighting_points',
      style: 'public_lighting_style',
      name: 'Pontos IP',
      clickable: true,
      checked: true,
      order: 1,
      geometryField: 'geom',
      srid: 4326,
    },
    {
      key: 'vw_alert_points',
      typeName: 'cml_londrina:vw_alert_points',
      style: 'alert_points',
      name: 'Alertas',
      clickable: true,
      checked: true,
      order: 2,
      geometryField: 'geom',
      srid: 4326,
    },
    {
      key: 'vw_occurrence_points',
      typeName: 'cml_londrina:vw_occurrence_points',
      style: 'occurrence_points',
      name: 'Ocorrências',
      clickable: true,
      checked: false,
      order: 3,
      geometryField: 'geom',
      srid: 4326,
    },
    {
      key: 'vw_anomaly_points',
      typeName: 'cml_londrina:vw_anomaly_points',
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
export const transformGeoJSONFeature = (feature: GeoJSON.Feature): GroupListPoint => {
  return { ...feature.properties } as GroupListPoint;
};
