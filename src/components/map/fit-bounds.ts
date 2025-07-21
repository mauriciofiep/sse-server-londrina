import { useEffect, useMemo } from 'react';
import { useMap } from 'react-leaflet';
import { calculateBounds, MarkerData } from '~/misc/map-utils';

interface FitBoundsProps {
  markers: MarkerData[];
  padding?: [number, number] | [number, number, number, number];
  maxZoom?: number;
  duration?: number;
  easeLinearity?: number;
  noMoveStart?: boolean;
}

/**
 * Hook que ajusta o mapa para caber todos os marcadores especificados.
 */
const FitBounds = ({
  markers,
  padding = [50, 50],
  maxZoom,
  duration,
  easeLinearity,
  noMoveStart,
}: FitBoundsProps) => {
  const map = useMap();
  const bounds = useMemo(() => calculateBounds(markers), [markers]);

  useEffect(() => {
    if (bounds) {
      const options = {
        padding,
        maxZoom,
        duration,
        easeLinearity,
        noMoveStart,
      };

      // Remove valores undefined para usar os padrões do Leaflet
      const cleanOptions = Object.fromEntries(
        Object.entries(options).filter(([, v]) => v !== undefined),
      );

      map.fitBounds(bounds, cleanOptions);
    }
  }, [map, bounds, padding, maxZoom, duration, easeLinearity, noMoveStart]);

  return null;
};

export default FitBounds;
