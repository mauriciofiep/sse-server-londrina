'use client';
import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import clsx from 'clsx';
import L, { Icon } from 'leaflet';

import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { DirectionMap } from '~/interfaces/public-lighting-point';

// --- Tipos e Constantes ---
// type Direction = { label: 'N' | 'L' | 'S' | 'O'; angle: number };
const directions: DirectionMap[] = [
  { label: 'N', angle: 270 },
  { label: 'L', angle: 0 },
  { label: 'S', angle: 90 },
  { label: 'O', angle: 180 },
];

const DEFAULT_COLOR = '#dc2626';
const DEFAULT_ZOOM = 18;
const DEFAULT_MARKER_SIZE = 24;
const DEFAULT_COMPASS_SIZE = 80;

const defaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface FlexibleMapUnifiedProps {
  lat: number;
  lng: number;
  onChange?: (data: { lat: number; lng: number; direction?: DirectionMap['label'] }) => void;
  color?: string;
  direction?: DirectionMap['label'];
  showDirection?: boolean;
  readOnly?: boolean;
  useDefaultMarker?: boolean;
  zoom?: number;
  style?: React.CSSProperties;
}

// --- Marcador Central Colorido ---
function ColoredMarker({
  position,
  color = DEFAULT_COLOR,
  draggable,
  onDragEnd,
}: {
  position: [number, number];
  color?: string;
  draggable?: boolean;
  onDragEnd?: (lat: number, lng: number) => void;
}) {
  const map = useMap();
  const markerRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const zoom = map.getZoom();
      // Ajuste a escala com base no zoom
      const newScale = Math.min(1, zoom / 18); // Exemplo: escala mínima de 0.5
      setScale(newScale);
    };

    map.on('zoomend', updateScale);
    updateScale(); // Inicializa a escala

    return () => {
      map.off('zoomend', updateScale);
    };
  }, [map]);

  const icon = useMemo(() => {
    return L.divIcon({
      html: `<div style="width:${DEFAULT_MARKER_SIZE}px;height:${DEFAULT_MARKER_SIZE}px;background:${color};border-radius:50%;border:2px solid ${color};box-shadow:0 2px 6px rgba(0,0,0,0.2); transform: scale(${scale});"></div>`,
      className: 'border-none',
      iconSize: [DEFAULT_MARKER_SIZE, DEFAULT_MARKER_SIZE],
      iconAnchor: [DEFAULT_MARKER_SIZE / 2, DEFAULT_MARKER_SIZE / 2],
    });
  }, [color, scale]);
  return (
    <Marker
      position={position}
      icon={icon}
      draggable={draggable}
      eventHandlers={
        draggable
          ? {
              dragend: (e) => {
                const { lat, lng } = e.target.getLatLng();
                if (onDragEnd) {
                  onDragEnd(lat, lng);
                }
              },
            }
          : undefined
      }
      ref={markerRef}
    />
  );
}

// --- Marcador com Rosa dos Ventos ---
function CompassMarker({
  position,
  rotation,
  color = DEFAULT_COLOR,
}: {
  position: [number, number];
  rotation: number;
  color?: string;
}) {
  const icon = useMemo(() => {
    return L.divIcon({
      html: `
        <svg viewBox="0 0 160 160" style="transform:rotate(${rotation}deg)">
          <circle cx="80" cy="80" r="30.5" stroke="black" stroke-width="3" fill="white"/>
          <circle cx="80" cy="80" r="62" stroke="black" stroke-width="3" fill="none"/>
          <line x1="17" y1="17" x2="143" y2="143" stroke="black" stroke-width="3"/>
          <line x1="143" y1="17" x2="17" y2="143" stroke="black" stroke-width="3"/>
          <line x1="18" y1="80" x2="142" y2="80" stroke="#6BBF50" stroke-width="6"/>
          <polygon points="142,72 156,80 142,88" fill="#6BBF50" stroke="#6BBF50" stroke-width="6"/>
          <circle cx="80" cy="80" r="12" fill="${color}" stroke="${color}" stroke-width="1"/>
        </svg>
      `,
      className: 'bg-transparent border-none',
      iconSize: [DEFAULT_COMPASS_SIZE, DEFAULT_COMPASS_SIZE],
      iconAnchor: [DEFAULT_COMPASS_SIZE / 2, DEFAULT_COMPASS_SIZE / 2],
    });
  }, [rotation, color]);
  return <Marker position={position} icon={icon} zIndexOffset={500} />;
}

// --- Rosa dos Ventos Overlay (acompanha o marcador) ---
function CompassOverlayAtMarker({
  position,
  children,
}: {
  position: [number, number];
  children: React.ReactNode;
}) {
  const map = useMap();
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);

  const update = useCallback(() => {
    if (!map) return;
    const containerPoint = map.latLngToContainerPoint(position);
    setPoint({ x: containerPoint.x, y: containerPoint.y });
  }, [map, position]);

  useEffect(() => {
    if (!map) return;
    update();
    map.on('move', update);
    map.on('zoom', update);
    return () => {
      map.off('move', update);
      map.off('zoom', update);
    };
  }, [map, position, update]);

  if (!point) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: point.x,
        top: point.y,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    >
      <div style={{ pointerEvents: 'auto' }}>{children}</div>
    </div>
  );
}

function CircularCompass({
  activeIndex,
  onSelect,
  color = DEFAULT_COLOR,
  disabled,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
  color?: string;
  disabled?: boolean;
}) {
  const positionClasses: Record<DirectionMap['label'], string> = {
    N: 'top-0 left-1/2 -translate-x-1/2',
    S: 'bottom-0 left-1/2 -translate-x-1/2',
    L: 'top-1/2 right-0 -translate-y-1/2',
    O: 'top-1/2 left-0 -translate-y-1/2',
  };

  const buttonBaseClasses =
    'absolute w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg pointer-events-auto transition-all duration-200 z-20';
  const buttonActiveClasses = 'bg-white border-2 border-green-900 text-green-900 shadow-lg';
  const buttonInactiveClasses = 'bg-white border-2 border-gray-300 text-gray-800 shadow';
  const buttonDisabledClasses = 'opacity-50 cursor-not-allowed';

  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 flex items-center justify-center pointer-events-none z-[1000]">
      {/* Centro colorido */}
      <div
        className="w-3 h-3 rounded-full z-10 border-2 border-white shadow-lg"
        style={{ backgroundColor: color }}
      />
      {directions.map((dir, index) => (
        <button
          key={dir.label}
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) onSelect(index);
          }}
          className={clsx(buttonBaseClasses, positionClasses[dir.label], {
            [buttonActiveClasses]: activeIndex === index,
            [buttonInactiveClasses]: activeIndex !== index,
            [buttonDisabledClasses]: disabled,
          })}
          aria-label={`Selecionar direção ${dir.label}`}
          type="button"
          style={{
            textShadow: '0 1px 4px rgba(0,0,0,0.15)',
          }}
          disabled={disabled}
        >
          {dir.label}
        </button>
      ))}
    </div>
  );
}

// --- Handler de eventos do mapa ---
function MapEventsHandler({
  onMapClick,
  readOnly,
}: {
  onMapClick: (lat: number, lng: number) => void;
  readOnly?: boolean;
}) {
  useMapEvents({
    click(e) {
      if (!readOnly) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

// --- Componente Principal Unificado ---
export default function MapPositionDirectionPicker({
  lat,
  lng,
  onChange,
  color,
  direction,
  showDirection = false,
  readOnly = false,
  useDefaultMarker = false,
  zoom = DEFAULT_ZOOM,
  style,
}: FlexibleMapUnifiedProps) {
  const [position, setPosition] = useState<[number, number]>([lat, lng]);
  const [directionIndex, setDirectionIndex] = useState<number>(
    direction ? directions.findIndex((d) => d.label === direction) : 0,
  );

  // O ponto só pode ser movido se NÃO estiver no modo direção e não for readOnly
  const isDraggable = !showDirection && !readOnly;

  // Permite zoom apenas se não estiver no modo de direção
  const isZoomable = !showDirection;

  // Atualiza posição se lat/lng mudar externamente
  useEffect(() => {
    setPosition([lat, lng]);
  }, [lat, lng]);

  // Atualiza direção se mudar externamente
  useEffect(() => {
    if (direction) {
      const idx = directions.findIndex((d) => d.label === direction);
      if (idx !== -1) setDirectionIndex(idx);
    }
  }, [direction]);

  // Handler para clique no mapa
  const handleMapClick = (lat: number, lng: number) => {
    setPosition([lat, lng]);
    if (onChange) {
      onChange({
        lat,
        lng,
        direction: showDirection ? directions[directionIndex].label : undefined,
      });
    }
  };

  // Handler para arrastar marcador
  const handleMarkerDragEnd = (lat: number, lng: number) => {
    setPosition([lat, lng]);
    if (onChange) {
      onChange({
        lat,
        lng,
        direction: showDirection ? directions[directionIndex].label : undefined,
      });
    }
  };

  // Handler para mudar direção
  const handleDirectionSelect = (newIndex: number) => {
    setDirectionIndex(newIndex);
    if (onChange) {
      onChange({
        lat: position[0],
        lng: position[1],
        direction: directions[newIndex].label,
      });
    }
  };

  // Cor padrão se não vier prop
  const markerColor = color || DEFAULT_COLOR;

  return (
    <div className="relative w-full h-96 rounded-lg overflow-hidden shadow-lg" style={style}>
      <MapContainer
        center={position}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom={isZoomable}
        dragging={isDraggable}
        doubleClickZoom={isZoomable}
        touchZoom={isZoomable}
        keyboard={isZoomable}
        zoomControl={false}
        attributionControl={false}
        boxZoom={isDraggable}
        // minZoom={zoom}
        // maxZoom={zoom}
        style={{ position: 'relative' }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapEventsHandler onMapClick={handleMapClick} readOnly={!isDraggable} />
        {showDirection ? (
          <CompassMarker
            position={position}
            rotation={directions[directionIndex].angle}
            color={markerColor}
          />
        ) : useDefaultMarker ? (
          <Marker
            position={position}
            draggable={isDraggable}
            eventHandlers={
              isDraggable
                ? {
                    dragend: (e) => {
                      const { lat, lng } = e.target.getLatLng();
                      handleMarkerDragEnd(lat, lng);
                    },
                  }
                : undefined
            }
            icon={defaultIcon}
          />
        ) : (
          <ColoredMarker
            position={position}
            color={markerColor}
            draggable={isDraggable}
            onDragEnd={handleMarkerDragEnd}
          />
        )}
        {/* Overlay da rosa dos ventos, agora acompanha o marcador */}
        {showDirection && (
          <CompassOverlayAtMarker position={position}>
            <CircularCompass
              activeIndex={directionIndex}
              onSelect={handleDirectionSelect}
              color={markerColor}
              disabled={readOnly}
            />
          </CompassOverlayAtMarker>
        )}
      </MapContainer>
    </div>
  );
}
