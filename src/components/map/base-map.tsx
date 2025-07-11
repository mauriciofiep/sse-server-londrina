'use client';

import React, { forwardRef } from 'react';

import L, { LatLngExpression } from 'leaflet';
import { MapContainer, TileLayer, MapContainerProps } from 'react-leaflet';

interface BaseMapProps extends Omit<MapContainerProps, 'children' | 'center' | 'zoom'> {
  center: LatLngExpression;
  zoom: number;
  minHeight?: string;
  className?: string;
  tileLayerUrl?: string;
  tileLayerAttribution?: string;
  children?: React.ReactNode;
}

const BaseMap = forwardRef<L.Map, BaseMapProps>(
  (
    {
      center,
      zoom,
      minHeight = '400px',
      className = '',
      tileLayerUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      tileLayerAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      children,
      ...restMapOptions
    }: BaseMapProps,
    ref,
  ) => {
    return (
      <MapContainer
        center={center}
        zoom={zoom}
        className={`h-full w-full ${className} z-1`}
        style={{ minHeight }}
        ref={ref}
        {...restMapOptions}
      >
        <TileLayer attribution={tileLayerAttribution} url={tileLayerUrl} />
        {children}
      </MapContainer>
    );
  },
);

BaseMap.displayName = 'BaseMap';

export default BaseMap;
