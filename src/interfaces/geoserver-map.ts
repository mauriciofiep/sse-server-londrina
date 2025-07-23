import * as GeoJSONTypes from 'geojson';
import { LatLngExpression } from 'leaflet';
import { MapContainerProps } from 'react-leaflet';

export type GeoServerFeature<
  G extends GeoJSONTypes.Geometry = GeoJSONTypes.Point,
  P = { [key: string]: unknown },
> = GeoJSONTypes.Feature<G, P>;

export interface GeoServerResponse<
  G extends GeoJSONTypes.Geometry = GeoJSONTypes.Point,
  P = { [key: string]: unknown },
> extends GeoJSONTypes.FeatureCollection<G, P> {
  features: GeoServerFeature<G, P>[];
}

export interface GeoServerMapProps extends Omit<MapContainerProps, 'children'> {
  center: LatLngExpression;
  zoom: number;
  minHeight?: string;
  layerDefinitions: GeoServerLayer[];
  geoServerUrl?: string;
  onPointClick?: (feature: GeoJSON.Feature | null) => void;
  enableDrawing?: boolean;
  readOnly?: boolean;
  onPolygonChange?: (wkt: string) => void;
}
export interface GeoServerLayer {
  key: string;
  typeName: string;
  style: string;
  name: string;
  order: number;
  clickable?: boolean;
  checked?: boolean;
  viewParams?: Record<string, unknown>;
  cqlFilter?: string;
  geometryField?: string;
  srid?: number;
}
