import * as GeoJSONTypes from 'geojson';
import { LatLngExpression } from 'leaflet';
import { MapContainerProps } from 'react-leaflet';

export interface GeoServerLayer {
  key: string;
  typeName: string;
  style: string;
  cqlFilter?: string;
  viewParams?: Record<string, unknown>;
  isClickable?: boolean;
}
export interface GeoServerFeature extends GeoJSONTypes.Feature<GeoJSONTypes.Point> {
  properties: {
    id: number;
    tag: number;
    [key: string]: unknown;
  };
}

export interface GeoServerResponse extends GeoJSONTypes.FeatureCollection<GeoJSONTypes.Point> {
  features: GeoServerFeature[];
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
