import { GeoServerLayer } from './geoserver-map';
import { PlatformParameters } from './parameters';

export interface MapPoint {
  id: number | string;
  latitude: string;
  longitude: string;
  tag: string | number;
}

export interface LeafletIconOptions {
  iconUrl: string;
  iconRetinaUrl?: string;
  shadowUrl?: string;
  iconSize: [number, number]; // [largura, altura]
  shadowSize?: [number, number];
  iconAnchor: [number, number]; // Ponto do ícone que corresponde à coordenada
  shadowAnchor?: [number, number];
  popupAnchor: [number, number]; // Ponto relativo ao iconAnchor onde o popup abre
}

//
export interface MapFiltersProps {
  alert_type?: string;
  anomaly_type?: string;

  // Filtros Ocorrências
  occurrence_type?: string;
  occurrence_subtype?: string;
  occurrence_status?: string;

  // Filtros Ponto IP
  point_type?: string;
  point_region?: string;
  luminaire_model?: string;
  point_communication?: string;
  group?: string;
}

export interface MapToolbarProps {
  activeLayers: string[];
  allLayers: GeoServerLayer[];
  submitFilters: React.Dispatch<React.SetStateAction<MapFiltersProps>>;
  toggleLayer: (layerKey: string) => void;
  setNewPoint: (show: boolean) => void;
  tags: {
    showTags: boolean;
    setShowTags: (show: boolean) => void;
  };
  permissions: string[];
  parameters?: PlatformParameters | null;
}

export interface FilterComponentProps<T = MapFiltersProps> {
  filters: T;
  setFilters: React.Dispatch<React.SetStateAction<T>>;
}
