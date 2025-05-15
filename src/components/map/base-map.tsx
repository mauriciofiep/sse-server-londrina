'use client';
import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { LatLngExpression, MapOptions } from 'leaflet';

interface BaseMapProps extends MapOptions {
  center: LatLngExpression;
  zoom: number;
  minHeight?: string;
  className?: string;
  tileLayerUrl?: string;
  tileLayerAttribution?: string;
  children?: React.ReactNode;
}

const BaseMap = ({
  center,
  zoom,
  minHeight = '400px',
  className = '',
  tileLayerUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  tileLayerAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  children,
  ...restMapOptions
}: BaseMapProps) => {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className={`h-full w-full ${className} z-1`}
      style={{ minHeight }}
      {...restMapOptions}
    >
      <TileLayer attribution={tileLayerAttribution} url={tileLayerUrl} />
      {children}
    </MapContainer>
  );
};

export default BaseMap;
