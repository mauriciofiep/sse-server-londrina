'use client';

import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L, { LatLngExpression } from 'leaflet';
import { calculateCenter } from '~/misc/map-utils';
import FitBounds from '~/components/map/fit-bounds';
import { DefaultPublicLightingPoint } from '~/interfaces/public-lighting-point';

const fillBlueOptions = { fillColor: 'red', color: 'red' };

// Configuração do ícone
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/images/alert/alert-lamp-2x.png',
  iconUrl: '/leaflet/images/alert/alert-lamp.png',
  shadowUrl: '/leaflet/images/street-lamp/street-lamp-shadow.png',

  iconSize: [32, 32],
  shadowSize: [32, 32],
  iconAnchor: [16, 32],
  shadowAnchor: [5, 32],
  popupAnchor: [-3, -76],
});

const AlertMap = ({ lightingPoints }: { lightingPoints?: DefaultPublicLightingPoint[] }) => {
  if (!lightingPoints || lightingPoints.length === 0) {
    return null;
  }

  const markers = lightingPoints.map((point) => ({
    position: [parseFloat(point.latitude), parseFloat(point.longitude)] as [number, number],
    popup: point.tag.toString(),
    id: point.id,
  }));

  // Posição inicial (será sobrescrita pelo fitBounds)
  const defaultPosition: LatLngExpression = calculateCenter(markers);

  return (
    <MapContainer center={defaultPosition} className="h-full w-full" style={{ minHeight: '500px' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitBounds markers={markers} />

      {markers.map((marker) => (
        <>
          <Marker key={marker.id || marker.popup} position={marker.position}>
            <Popup>{marker.popup}</Popup>
          </Marker>
          {/* <Circle center={marker.position} pathOptions={fillBlueOptions} radius={20} /> */}
        </>
      ))}
    </MapContainer>
  );
};

export default AlertMap;
