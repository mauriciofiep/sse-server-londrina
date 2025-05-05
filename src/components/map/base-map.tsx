'use client';
import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';

interface BaseMapProps {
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
  ...mapOptions
}: BaseMapProps) => {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className={`h-full w-full ${className}`}
      style={{ minHeight }}
      {...mapOptions}
    >
      <TileLayer attribution={tileLayerAttribution} url={tileLayerUrl} />
      {children}
    </MapContainer>
  );
};

export default BaseMap;
