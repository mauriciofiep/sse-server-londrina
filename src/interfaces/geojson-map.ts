import * as GeoJSONTypes from 'geojson';
import { DefaultFiltersProps } from './default-filters-props';

export interface FeatureProperties {
  layer?: 'point' | 'occurrence' | 'alert' | 'anomaly';

  // ponto
  point_id?: number;
  tag: string | number;
  point_type?: number;
  luminaire_model_color?: string;
  group?: number;

  // Alerta
  alert_id?: number;

  // Ocorrencia
  occurrence_id?: number;
  occurrence_type?: number;

  // anormalidade
  anomaly_id?: number;
  abnormality?: number;

  // Propriedades adicionadas para o destaque no GroupMap
  isCurrentGroupMember?: boolean; // se true é do grupo visualizado
  isMemberOfCurrentGroupSubgroup?: boolean; // se true pertence a um subgroup do grupo atual
  belongsToUnrelatedGroup?: boolean; // se true pertence a um grupo não relacionado
  hasNoGroup?: boolean; // não pertence a um grupo
}

export type GeoJsonCollections = Record<
  string,
  GeoJSONTypes.FeatureCollection<GeoJSONTypes.Point, FeatureProperties>
>;

export interface GeoJsonFeature
  extends GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties> {
  type: 'Feature';
  geometry: GeoJSONTypes.Point;
  properties: FeatureProperties;
}

export interface GeoJsonMapFiltersProps extends DefaultFiltersProps {
  include?: Array<'points' | 'occurrences' | 'alerts' | 'anomalies'>;
  bbox?: [number, number, number, number];
  filters?: {
    occurrences?: {
      status?: number;
      type?: string;
    };
    alerts?: {
      status?: number;
    };
    anomalies?: {
      status?: number;
    };
  };
}
