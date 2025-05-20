import * as GeoJSONTypes from 'geojson';
import { DefaultFiltersProps } from './default-filters-props';

export interface FeatureProperties {
  layer?: 'point' | 'occurrence' | 'alert' | 'anomaly';

  // ponto
  point_id?: number;
  tag: string;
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
  isCurrentGroupMember?: boolean;
  isAssociatedWithOtherGroup?: boolean;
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
