'use client';

import React, { useState, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { LatLngExpression, Icon, Marker as LeafletMarker } from 'leaflet';

// Importe o CSS do Leaflet. É crucial para o mapa renderizar corretamente.
import 'leaflet/dist/leaflet.css';

// Corrige o problema do ícone padrão do Leaflet com o Webpack
const defaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface LocationSelectorMapProps {
  initialPosition: LatLngExpression;
  onLocationChange: (lat: number, lng: number) => void;
  readOnly?: boolean;
}

// Componente interno para lidar com eventos de clique no mapa
function MapEventsHandler({
  onMapClick,
  readOnly,
}: {
  onMapClick: (latlng: LatLngExpression) => void;
  readOnly: boolean;
}) {
  useMapEvents({
    click(e) {
      if (!readOnly) {
        onMapClick(e.latlng);
      }
    },
  });
  return null;
}

export default function LocationSelectorMap({
  initialPosition,
  onLocationChange,
  readOnly = false,
}: LocationSelectorMapProps) {
  const [markerPosition, setMarkerPosition] = useState<LatLngExpression | null>(initialPosition);
  const markerRef = useRef<LeafletMarker>(null);

  // Evento para quando o usuário solta o marcador após arrastá-lo
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const { lat, lng } = marker.getLatLng();
          onLocationChange(lat, lng);
        }
      },
    }),
    [onLocationChange],
  );

  // Função chamada quando o mapa é clicado
  const handleMapClick = (latlng: LatLngExpression) => {
    setMarkerPosition(latlng);
    if ('lat' in latlng && 'lng' in latlng) {
      onLocationChange(latlng.lat, latlng.lng);
    }
  };

  return (
    <MapContainer
      center={initialPosition}
      zoom={16}
      scrollWheelZoom={true}
      style={{ height: '60vh', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapEventsHandler onMapClick={handleMapClick} readOnly={readOnly} />
      {markerPosition && (
        <Marker
          position={markerPosition}
          draggable={!readOnly}
          eventHandlers={eventHandlers}
          ref={markerRef}
          icon={defaultIcon}
        />
      )}
    </MapContainer>
  );
}
