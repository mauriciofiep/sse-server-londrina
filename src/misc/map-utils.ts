// src/utils/mapUtils.ts
import { LatLngExpression, LatLngBoundsExpression } from 'leaflet';

// Define um tipo para seus marcadores para melhor clareza
export type MarkerData = {
  position: [number, number];
  popup?: string;
  id?: number | string;
  // outras propriedades como 'icon' podem ser adicionadas se necessário
};

/**
 * Calcula o ponto geográfico médio de uma lista de marcadores.
 * @param markers Array de objetos marcadores, cada um com uma propriedade 'position'.
 * @returns A coordenada [latitude, longitude] do ponto médio, ou um centro padrão se a lista estiver vazia.
 */
export const calculateCenter = (markers: MarkerData[]): LatLngExpression => {
  if (!markers || markers.length === 0) {
    return [-23.304408, -51.15949]; // Retorna um centro padrão
  }

  if (markers.length === 1) {
    return markers[0].position; // Se houver apenas um marcador, o centro é ele mesmo
  }

  let sumLat = 0;
  let sumLng = 0;

  markers.forEach((marker) => {
    sumLat += marker.position[0];
    sumLng += marker.position[1];
  });

  const centerLat = sumLat / markers.length;
  const centerLng = sumLng / markers.length;

  return [centerLat, centerLng];
};

/**
 * Calcula os limites geográficos (bounding box) que englobam todos os marcadores.
 * @param markers Array de objetos marcadores, cada um com uma propriedade 'position'.
 * @returns Um LatLngBoundsExpression ([[minLat, minLng], [maxLat, maxLng]]) ou null se a lista estiver vazia.
 */
export const calculateBounds = (markers: MarkerData[]): LatLngBoundsExpression | null => {
  if (!markers || markers.length === 0) {
    return null; // Não há limites se não houver marcadores
  }

  // Inicializa com as coordenadas do primeiro marcador
  let minLat = markers[0].position[0];
  let maxLat = markers[0].position[0];
  let minLng = markers[0].position[1];
  let maxLng = markers[0].position[1];

  // Itera pelos demais marcadores para encontrar os mínimos e máximos
  markers.forEach((marker) => {
    const [lat, lng] = marker.position;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  });

  // Retorna os limites no formato esperado pelo Leaflet
  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ];
};
