/* eslint-disable prettier/prettier */
// src/components/Map.tsx
'use client';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  Circle,
  LayersControl,
  FeatureGroup,
  useMap,
} from 'react-leaflet';
import { useEffect, useState } from 'react';
import L, { LatLngBoundsExpression, LatLngExpression } from 'leaflet';
import { calculateBounds, calculateCenter } from '~/misc/map-utils';
/*
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/images/street-lamp-2x.png',
  iconUrl: '/leaflet/images/street-lamp.png',
  shadowUrl: '/leaflet/images/marker-shadow.png',
});
*/

// Tipo para os marcadores (opcional, mas bom para clareza)
type MarkerData = {
  position: [number, number];
  popup: string;
  icon?: L.Icon;
};

const lampIcon = L.icon({
  iconRetinaUrl: '/leaflet/images/street-lamp/street-lamp-2x.png',
  iconUrl: '/leaflet/images/street-lamp/street-lamp.png',
  shadowUrl: '/leaflet/images/street-lamp/street-lamp-shadow.png',

  iconSize: [32, 32], // size of the icon
  shadowSize: [32, 32], // size of the shadow
  iconAnchor: [16, 32], // point of the icon which will correspond to marker's location
  shadowAnchor: [5, 32], // the same for the shadow
  popupAnchor: [-3, -76], // point from which the popup should open relative to the iconAnchor
});

const energyIcon = L.icon({
  iconRetinaUrl: '/leaflet/images/no-energy/no-energy-lamp-2x.png',
  iconUrl: '/leaflet/images/no-energy/no-energy-lamp.png',
  shadowUrl: '/leaflet/images/no-energy/street-lamp-shadow.png',

  iconSize: [32, 32], // size of the icon
  shadowSize: [32, 32], // size of the shadow
  iconAnchor: [16, 32], // point of the icon which will correspond to marker's location
  shadowAnchor: [5, 32], // the same for the shadow
  popupAnchor: [-3, -76], // point from which the popup should open relative to the iconAnchor
});

const alertIcon = L.icon({
  iconRetinaUrl: '/leaflet/images/alert/alert-lamp-2x.png',
  iconUrl: '/leaflet/images/alert/alert-lamp.png',
  shadowUrl: '/leaflet/images/alert/street-lamp-shadow.png',

  iconSize: [32, 32], // size of the icon
  shadowSize: [32, 32], // size of the shadow
  iconAnchor: [16, 32], // point of the icon which will correspond to marker's location
  shadowAnchor: [5, 32], // the same for the shadow
  popupAnchor: [-3, -76], // point from which the popup should open relative to the iconAnchor
});

const fillBlueOptions = { fillColor: 'blue' };

// --- Componente Auxiliar para Ajustar os Limites ---
interface FitBoundsProps {
  bounds: LatLngBoundsExpression | null;
}

const FitBounds: React.FC<FitBoundsProps> = ({ bounds }) => {
  const map = useMap(); // Hook para obter a instância do mapa

  useEffect(() => {
    if (bounds) {
      // Adiciona um pequeno padding para que os marcadores não fiquem colados na borda
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, bounds]); // Executa quando 'map' ou 'bounds' mudarem

  return null; // Este componente não renderiza nada visualmente
};

const Map = () => {
  const [markers] = useState<MarkerData[]>([
    { position: [-23.303373, -51.160219], popup: 'Módulo 3', icon: alertIcon },
    { position: [-23.303473, -51.160219], popup: 'Módulo 13.9', icon: alertIcon },
    { position: [-23.303573, -51.160219], popup: 'Módulo 13.8', icon: alertIcon },
    { position: [-23.303673, -51.160219], popup: 'Módulo 13.7' },
    { position: [-23.303773, -51.160219], popup: 'Módulo 13.6' },
    { position: [-23.303873, -51.160219], popup: 'Módulo 13.5' },
    { position: [-23.303973, -51.160219], popup: 'Módulo 13.4' },
    { position: [-23.304073, -51.160219], popup: 'Módulo 13.3' },
    { position: [-23.304173, -51.160219], popup: 'Módulo 13.2' },
    { position: [-23.304273, -51.160219], popup: 'Módulo 13.1' },

    { position: [-23.304401, -51.160219], popup: 'Módulo 1', icon: energyIcon },

    { position: [-23.303373, -51.159033], popup: 'Módulo 4' },

    { position: [-23.303473, -51.159033], popup: 'Módulo 24.9' },
    { position: [-23.303573, -51.159033], popup: 'Módulo 24.8' },
    { position: [-23.303673, -51.159033], popup: 'Módulo 24.7' },
    { position: [-23.303773, -51.159033], popup: 'Módulo 24.6' },
    { position: [-23.303873, -51.159033], popup: 'Módulo 24.5' },
    { position: [-23.303973, -51.159033], popup: 'Módulo 24.4' },
    { position: [-23.304073, -51.159033], popup: 'Módulo 24.3' },
    { position: [-23.304173, -51.159033], popup: 'Módulo 24.2' },
    { position: [-23.304273, -51.159033], popup: 'Módulo 24.1' },

    { position: [-23.304401, -51.159033], popup: 'Módulo 2', icon: energyIcon },

    { position: [-23.304401, -51.159133], popup: 'Módulo 12.9', icon: energyIcon },
    { position: [-23.304401, -51.159233], popup: 'Módulo 12.8', icon: energyIcon },
    { position: [-23.304401, -51.159333], popup: 'Módulo 12.7', icon: energyIcon },
    { position: [-23.304401, -51.159433], popup: 'Módulo 12.6', icon: energyIcon },
    { position: [-23.304401, -51.159533], popup: 'Módulo 12.5', icon: energyIcon },
    { position: [-23.304401, -51.159633], popup: 'Módulo 12.4', icon: energyIcon },
    { position: [-23.304401, -51.159733], popup: 'Módulo 12.3', icon: energyIcon },
    { position: [-23.304401, -51.159833], popup: 'Módulo 12.2', icon: energyIcon },
    { position: [-23.304401, -51.159933], popup: 'Módulo 12.1', icon: energyIcon },
    { position: [-23.304401, -51.160033], popup: 'Módulo 12.0', icon: energyIcon },
    { position: [-23.304401, -51.160133], popup: 'Módulo 12.-1', icon: energyIcon },

    { position: [-23.303373, -51.159133], popup: 'Módulo 34.9' },
    { position: [-23.303373, -51.159233], popup: 'Módulo 34.8' },
    { position: [-23.303373, -51.159333], popup: 'Módulo 34.7' },
    { position: [-23.303373, -51.159433], popup: 'Módulo 34.6' },
    { position: [-23.303373, -51.159533], popup: 'Módulo 34.5' },
    { position: [-23.303373, -51.159633], popup: 'Módulo 34.4' },
    { position: [-23.303373, -51.159733], popup: 'Módulo 34.3' },
    { position: [-23.303373, -51.159833], popup: 'Módulo 34.2' },
    { position: [-23.303373, -51.159933], popup: 'Módulo 34.1' },
    { position: [-23.303373, -51.160033], popup: 'Módulo 34.0', icon: alertIcon },
    { position: [-23.303373, -51.160133], popup: 'Módulo 34.-1', icon: alertIcon },
  ]);

  // Calcula o centro inicial usando a função helper
  const initialCenter = calculateCenter(markers);

  // Calcula os limites iniciais usando a função helper
  const initialBounds = calculateBounds(markers);

  // Filtra marcadores de cada tipo:
  const alertMarkers = markers.filter((m) => m.icon === alertIcon);
  const energyMarkers = markers.filter((m) => m.icon === energyIcon);
  const otherMarkers = markers.filter((m) => m.icon !== alertIcon && m.icon !== energyIcon);

  const MapEvents = () => {
    useMapEvents({
      click(e) {
        console.log('Clicou no mapa', e.latlng);
        return;
        /*
        const newMarker = {
          position: [e.latlng.lat, e.latlng.lng],
          popup: 'Novo marcador',
        };
        // Se precisar recalcular o centro/bounds ao adicionar/remover marcadores,
        // você precisaria chamar calculateCenter/calculateBounds novamente aqui
        // e atualizar algum estado que passe para MapContainer ou FitBounds.
        // Por enquanto, setMarkers não vai reajustar o zoom automaticamente.
        setMarkers((prev) => [...prev, newMarker]);
        */
      },
    });
    return null;
  };

  return (
    <MapContainer center={initialCenter} className="h-[calc(100vh-160px)] w-full">
      <MapEvents />
      <TileLayer
        attribution='Map data © <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxNativeZoom={20}
        maxZoom={20}
      />

      {/* Adiciona o componente FitBounds aqui, passando os limites calculados */}
      {initialBounds && <FitBounds bounds={initialBounds} />}

      <LayersControl position="topright">
        {/* Camada de marcadores em alerta */}
        <LayersControl.Overlay name="Luminárias em alerta" checked={true}>
          <FeatureGroup>
            {alertMarkers.map((marker, idx) => (
              <Marker key={idx} position={marker.position as LatLngExpression} icon={alertIcon}>
                <Popup>{marker.popup}</Popup>
              </Marker>
            ))}
          </FeatureGroup>
        </LayersControl.Overlay>

        {/* Camada de marcadores sem energia */}
        <LayersControl.Overlay name="Luminárias sem energia" checked={true}>
          <FeatureGroup>
            {energyMarkers.map((marker, idx) => (
              <Marker key={idx} position={marker.position as LatLngExpression} icon={energyIcon}>
                <Popup>{marker.popup}</Popup>
              </Marker>
            ))}
          </FeatureGroup>
        </LayersControl.Overlay>

        {/* Camada de demais luminárias (sem ícone explícito ou usando lampIcon) */}
        <LayersControl.Overlay name="Demais luminárias" checked={true}>
          <FeatureGroup>
            {otherMarkers.map((marker, idx) => (
              <Marker
                key={idx}
                position={marker.position as LatLngExpression}
                icon={lampIcon} // se quiser usar seu ícone padrão
              >
                <Popup>{marker.popup}</Popup>
              </Marker>
            ))}
          </FeatureGroup>
        </LayersControl.Overlay>

        {/* Exemplo de outra camada qualquer */}
        <LayersControl.Overlay name="Círculo">
          <FeatureGroup pathOptions={{ color: 'purple' }}>
            <Popup>Popup in FeatureGroup</Popup>
            <Circle center={initialCenter} pathOptions={fillBlueOptions} radius={100} />
          </FeatureGroup>
        </LayersControl.Overlay>
      </LayersControl>
    </MapContainer>
  );
};

export default Map;
