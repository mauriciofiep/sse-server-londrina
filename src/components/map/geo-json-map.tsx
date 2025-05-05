'use client';

import React, { useRef } from 'react';
import BaseMap from './base-map';
import { GeoJSON } from 'react-leaflet';
import L, { LatLng, LatLngExpression, Layer, PathOptions } from 'leaflet';
import * as GeoJSONTypes from 'geojson';

interface GeoJsonMapProps {
  geoJsonData?: GeoJSONTypes.GeoJsonObject;
  geoJsonStyle?: (feature?: GeoJSONTypes.Feature) => PathOptions;
  geoJsonOnEachFeature?: (feature: GeoJSONTypes.Feature, layer: Layer) => void;
  geoJsonPointToLayer?: (
    feature: GeoJSONTypes.Feature<GeoJSONTypes.Point>,
    latlng: LatLng,
  ) => Layer;
  center: LatLngExpression;
  zoom: number;
  minHeight?: string;
  className?: string;
  emptyStateMessage?: React.ReactNode;
  tileLayerUrl?: string;
  tileLayerAttribution?: string;
  children?: React.ReactNode;
}

const GeoJsonMap = ({
  geoJsonData,
  geoJsonStyle,
  geoJsonOnEachFeature,
  geoJsonPointToLayer,
  center,
  zoom,
  minHeight = '400px',
  className = '',
  emptyStateMessage = <p className="text-gray-500">Nenhum dado GeoJSON disponível.</p>,
  tileLayerUrl,
  tileLayerAttribution,
  children,
  ...mapOptions
}: GeoJsonMapProps) => {
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);

  // Lidar com estado vazio
  if (!geoJsonData) {
    return (
      <div
        className={`h-full w-full flex items-center justify-center bg-gray-100 ${className}`}
        style={{ minHeight }}
      >
        {emptyStateMessage}
      </div>
    );
  }

  return (
    <BaseMap
      center={center}
      zoom={zoom}
      minHeight={minHeight}
      className={className}
      tileLayerUrl={tileLayerUrl}
      tileLayerAttribution={tileLayerAttribution}
      {...mapOptions}
    >
      {/* Renderiza a camada GeoJSON como filha do BaseMap */}
      <GeoJSON
        ref={geoJsonLayerRef}
        key={JSON.stringify(geoJsonData)}
        data={geoJsonData}
        style={geoJsonStyle}
        onEachFeature={geoJsonOnEachFeature}
        pointToLayer={geoJsonPointToLayer}
      />

      {children}
    </BaseMap>
  );
};

export default GeoJsonMap;
