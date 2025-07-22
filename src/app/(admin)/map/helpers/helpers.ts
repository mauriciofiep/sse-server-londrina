export interface LayerFilterMapping {
  layerKey: string;
  filterComponent: 'point' | 'alert' | 'anomaly' | 'occurrence';
  displayName: string;
}

// Mapeamento das layers com seus respectivos filtros
export const LAYER_FILTER_MAPPINGS: LayerFilterMapping[] = [
  { layerKey: 'vw_public_lighting_points', filterComponent: 'point', displayName: 'Pontos IP' },
  { layerKey: 'vw_alert_points', filterComponent: 'alert', displayName: 'Alertas' },
  { layerKey: 'vw_anomaly_points', filterComponent: 'anomaly', displayName: 'Anormalidades' },
  { layerKey: 'vw_occurrence_points', filterComponent: 'occurrence', displayName: 'Ocorrências' },
];

export const isLayerActive = (layerKey: string, activeLayers: string[]): boolean => {
  return activeLayers.includes(layerKey);
};

export const showFilter = (
  filterType: 'point' | 'alert' | 'anomaly' | 'occurrence',
  activeLayers: string[],
): boolean => {
  const mapping = LAYER_FILTER_MAPPINGS.find((m) => m.filterComponent === filterType);
  return mapping ? activeLayers.includes(mapping.layerKey) : false;
};
