'use client';

import { LatLngExpression } from 'leaflet';
import GeoServerMap from '~/components/map/geoserver-map';
import { FeatureType, getLayerTypeName } from '~/constants/map';
import { calculateCenter } from '~/misc/map-utils';

type LightingPoint = {
  id: number;
  latitude: string;
  longitude: string;
  tag: number | string;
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
    position: [parseFloat(point.latitude), parseFloat(point.longitude)] as [number, number],
    popup: point.tag.toString(),
    id: point.id,
  }));

  const cqlFilter = lightingPoints.map((point) => `id=${point.id}`).join(' OR ');

  const layerDefinitions = [
    {
      key: FeatureType.LIGHTING_POINT,
      typeName: getLayerTypeName(FeatureType.LIGHTING_POINT),
      style: 'public_lighting_style_tags',
      name: 'Pontos IP Temporários',
      clickable: false,
      checked: true,
      order: 1,
      geometryField: 'geom',
      srid: 4326,
      cqlFilter,
    },
  ];

  // Posição inicial (será sobrescrita pelo fitBounds)
  const defaultPosition: LatLngExpression = calculateCenter(markers);

  return <GeoServerMap center={defaultPosition} zoom={18} layerDefinitions={layerDefinitions} />;
};

export default TemporaryMap;
