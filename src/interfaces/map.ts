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
