'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L, { LatLngExpression, LatLngBounds } from 'leaflet';

type LightingPoint = {
  id: number;
  latitude: string;
  longitude: string;
  tag: number | string;
};

type MarkerType = {
  position: LatLngExpression;
  popup: string;
  id?: number;
};

// Configuração do ícone
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/images/marker-icon-2x.png',
  iconUrl: '/leaflet/images/marker-icon.png',
  shadowUrl: '/leaflet/images/marker-shadow.png',
});

const MapContent = ({ markers }: { markers: MarkerType[] }) => {
  const map = useMap();

  useEffect(() => {
    if (markers.length > 0) {
      // Cria um bounds que contém todos os marcadores
      const bounds = new LatLngBounds(markers.map((marker) => marker.position));

      // Ajusta a visualização para mostrar todos os marcadores
      map.fitBounds(bounds, {
        padding: [50, 50], // Padding opcional para não colar nas bordas
        maxZoom: 18, // Zoom máximo permitido
      });
    }
  }, [markers, map]);

  return null;
};

const TemporaryMap = ({ lightingPoints }: { lightingPoints: LightingPoint[] }) => {
  if (!lightingPoints || lightingPoints.length === 0) {
    return (
      <div
        className="h-full w-full flex items-center justify-center bg-gray-100"
        style={{ minHeight: '400px' }}
      >
        <p className="text-gray-500">Nenhum ponto de iluminação disponível.</p>
      </div>
    );
  }

  const markers = lightingPoints.map((point) => ({
    position: [parseFloat(point.latitude), parseFloat(point.longitude)] as LatLngExpression,
    popup: point.tag.toString(),
    id: point.id,
  }));

  console.log(markers);

  // Posição inicial (será sobrescrita pelo fitBounds)
  const defaultPosition: LatLngExpression = markers[0]?.position || [-23.303373, -51.160219];

  return (
    <MapContainer
      center={defaultPosition}
      zoom={15}
      className="h-full w-full"
      style={{ minHeight: '400px' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapContent markers={markers} />

      {markers.map((marker) => (
        <Marker key={marker.id || marker.popup} position={marker.position}>
          <Popup>{marker.popup}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default TemporaryMap;
