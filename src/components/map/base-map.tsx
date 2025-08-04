'use client';

import React, { forwardRef } from 'react';

import L, { LatLngExpression } from 'leaflet';
import { MapContainer, MapContainerProps, TileLayer } from 'react-leaflet';
import { applyMapTranslation, translateDrawPtBr } from './translate/pt-br';

interface BaseMapProps extends Omit<MapContainerProps, 'children' | 'center' | 'zoom'> {
  center: LatLngExpression;
  zoom: number;
  minHeight?: string;
  cursor?: string;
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
    // Callback para aplicar tradução quando o mapa estiver pronto
    const handleMapCreated = (map: L.Map | null) => {
      if (map) {
        map.whenReady(async () => {
          await translateDrawPtBr();
          applyMapTranslation(map);
        });
      }

      if (ref && typeof ref === 'function') {
        ref(map);
      } else if (ref) {
        ref.current = map;
      }
    };
    return (
      <MapContainer
        center={center}
        zoom={zoom}
        className={`h-full w-full z-10 ${className}`}
        ref={handleMapCreated}
        style={{ minHeight, ...restMapOptions.style }}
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
