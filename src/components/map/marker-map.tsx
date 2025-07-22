'use client';
import React, { ReactNode } from 'react';
import BaseMap from './base-map';
import FitBounds from './fit-bounds';

import { Marker, Popup } from 'react-leaflet';
import L, { LatLngExpression, MapOptions } from 'leaflet';
import { calculateCenter } from '~/misc/map-utils';
import { LeafletIconOptions, MapPoint } from '~/interfaces/map';

interface MarkerData {
  position: [number, number];
  popup: string;
  id: string | number;
}

interface MarkerMapProps extends MapOptions {
  points: MapPoint[];
  iconOptions: LeafletIconOptions;
  minHeight?: string;
  className?: string;
  emptyStateMessage?: ReactNode;
  initialCenter?: LatLngExpression;
  initialZoom?: number;
  children?: ReactNode;
}

const MarkerMap = ({
  points,
  iconOptions,
  minHeight = '400px',
  className = '',
  emptyStateMessage = <p className="text-gray-500">Nenhum ponto disponível.</p>,
  initialCenter,
  initialZoom = 13,
  children,
  ...restMapOptions
}: MarkerMapProps) => {
  if (!points || points.length === 0) {
    return (
      <div
        className={`h-full w-full flex items-center justify-center bg-gray-100 ${className}`}
        style={{ minHeight }}
      >
        {emptyStateMessage}
      </div>
    );
  }

  const markers: MarkerData[] = points
    .map((point) => {
      const lat = parseFloat(point.latitude);
      const lon = parseFloat(point.longitude);

      if (isNaN(lat) || isNaN(lon)) {
        console.warn(`Coordenadas inválidas para o ponto ID: ${point.id}`, point);
        return null;
      }

      return {
        position: [lat, lon] as [number, number],
        popup: point.tag.toString(), // Assumindo que point.tag existe e pode ser convertido para string
        id: point.id,
      };
    })
    .filter((marker): marker is MarkerData => marker !== null);

  if (markers.length === 0) {
    return (
      <div
        className={`h-full w-full flex items-center justify-center bg-gray-100 ${className}`}
        style={{ minHeight }}
      >
        {emptyStateMessage}
      </div>
    );
  }

  const customIcon = new L.Icon(iconOptions);
  const defaultCenter = initialCenter ?? calculateCenter(markers);

  return (
    <BaseMap
      center={defaultCenter}
      zoom={initialZoom}
      minHeight={minHeight}
      className={className}
      {...restMapOptions}
    >
      <FitBounds markers={markers} />
      {markers.map((marker) => (
        <Marker key={marker.id} position={marker.position} icon={customIcon}>
          <Popup>{marker.popup}</Popup>
        </Marker>
      ))}

      {children}
    </BaseMap>
  );
};

export default MarkerMap;
