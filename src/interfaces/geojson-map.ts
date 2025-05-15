import * as GeoJSONTypes from 'geojson';
import { DefaultFiltersProps } from './default-filters-props';

export interface FeatureProperties {
  layer: string; // Tipo de dado (Alertas, ocorrencias, pontos e etc)

  // ponto
  tag: string; // Tag do ponto
  luminaire_model_color?: string; // cor do modelo da luminária
  point_type?: number; // Tipo do ponto viario, ornamental ou comando
  point_id?: number; // Id do ponto
  group?: number;

  // Alerta
  alert_id?: number; // Id do alerta

  // Ocorrencia
  occurrence_id?: number; // Id da ocorrencia
  occurrence_type?: number; // Tipo de ocorrencia acesa durante o dia ou apagada durante a noite

  // anormalidade
  anomaly_id?: number; // Id da anormalidade
  abnormality?: number; // Tipo da anormalidade (sem anergia ou fenomeno natural)
}

export type GeoJsonCollections = Record<
  string,
  GeoJSONTypes.FeatureCollection<GeoJSONTypes.Point, FeatureProperties>
>;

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
