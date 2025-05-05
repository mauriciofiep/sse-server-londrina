'use client';
import React, { ReactNode } from 'react';
import BaseMap from './base-map';
import FitBounds from './fit-bounds'; // Seu componente FitBounds

import { Marker, Popup } from 'react-leaflet';
import L, { LatLngExpression } from 'leaflet';
import { calculateCenter } from '~/misc/map-utils';
import { LeafletIconOptions, MapPoint } from '~/interfaces/map';

interface MarkerMapProps {
  points: MapPoint[];
  iconOptions: LeafletIconOptions;
  minHeight?: string;
  className?: string;
  emptyStateMessage?: ReactNode;
  // Props para BaseMap (opcionalmente, pode ter valores padrão aqui)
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
}: MarkerMapProps) => {
  if (!points || points.length === 0) {
    // Renderizar estado vazio fora do BaseMap
    return (
      <div
        className={`h-full w-full flex items-center justify-center bg-gray-100 ${className}`}
        style={{ minHeight }}
      >
        {emptyStateMessage}
      </div>
    );
  }

  const markers = points.map((point) => ({
    position: [parseFloat(point.latitude), parseFloat(point.longitude)] as [number, number],
    popup: point.tag.toString(),
    id: point.id,
  }));

  const customIcon = new L.Icon(iconOptions);
  const defaultCenter = initialCenter ?? calculateCenter(markers);

  return (
    <BaseMap center={defaultCenter} zoom={initialZoom} minHeight={minHeight} className={className}>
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
