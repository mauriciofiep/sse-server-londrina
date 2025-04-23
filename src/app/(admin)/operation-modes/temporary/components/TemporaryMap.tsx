'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L, { LatLngExpression } from 'leaflet';
import { calculateCenter } from '~/misc/map-utils';
import FitBounds from '~/components/map/fit-bounds';

type LightingPoint = {
  id: number;
  latitude: string;
  longitude: string;
  tag: number | string;
};

// Configuração do ícone
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/images/street-lamp/street-lamp-2x.png',
  iconUrl: '/leaflet/images/street-lamp/street-lamp.png',
  shadowUrl: '/leaflet/images/street-lamp/street-lamp-shadow.png',

  iconSize: [32, 32], // size of the icon
  shadowSize: [32, 32], // size of the shadow
  iconAnchor: [16, 32], // point of the icon which will correspond to marker's location
  shadowAnchor: [5, 32], // the same for the shadow
  popupAnchor: [-3, -76], // point from which the popup should open relative to the iconAnchor
});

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
    position: [parseFloat(point.latitude), parseFloat(point.longitude)] as [number, number],
    popup: point.tag.toString(),
    id: point.id,
  }));

  // Posição inicial (será sobrescrita pelo fitBounds)
  const defaultPosition: LatLngExpression = calculateCenter(markers);

  return (
    <MapContainer
      center={defaultPosition}
      className="h-full w-full relative z-10"
      style={{ minHeight: '400px' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitBounds markers={markers} />

      {markers.map((marker) => (
        <Marker key={marker.id || marker.popup} position={marker.position}>
          <Popup>{marker.popup}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default TemporaryMap;
