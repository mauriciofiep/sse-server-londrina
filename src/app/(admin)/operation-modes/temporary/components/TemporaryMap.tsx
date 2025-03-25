// src/components/Map.tsx
'use client';

import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { useState } from 'react';
import L, { LatLngExpression } from 'leaflet';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/images/marker-icon-2x.png',
  iconUrl: '/leaflet/images/marker-icon.png',
  shadowUrl: '/leaflet/images/marker-shadow.png',
});

const position: LatLngExpression = [-23.55052, -46.633308]; // São Paulo

const TemporaryMap = () => {
  const [markers, setMarkers] = useState([
    { position: [-23.55052, -46.633308], popup: 'São Paulo' },
    { position: [-22.9068, -43.1729], popup: 'Rio de Janeiro' },
    { position: [-15.7942, -47.8822], popup: 'Brasília' },
  ]);

  const MapEvents = () => {
    useMapEvents({
      click(e) {
        const newMarker = {
          position: [e.latlng.lat, e.latlng.lng],
          popup: 'Novo marcador',
        };
        setMarkers((prev) => [...prev, newMarker]);
      },
    });
    return null;
  };

  return (
    <MapContainer center={position} zoom={5} className="h-full w-full">
      <MapEvents />
      <TileLayer
        attribution='Map data © <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {markers.map((marker, idx) => (
        <Marker key={idx} position={marker.position as LatLngExpression}>
          <Popup>{marker.popup}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default TemporaryMap;
