import GeoJsonMap from '~/components/map/geo-json-map';

import {
  onEachFeatureGeoJsonMap,
  pointToLayerGeoJsonMap,
  styleFeatureGeoJsonMap,
} from '~/components/map/helpers';
import { Circle } from 'react-leaflet';
import { useCallback, useState } from 'react';
import { CreatePane } from './components/create-pane';
import { Group, GroupFormMode } from '~/interfaces/group';
import { GeoJsonCollections } from '~/interfaces/geojson-map';
import { LegendMap } from './components/legend';

interface GroupMapProps {
  geoJsonData?: GeoJsonCollections;
  group?: Group;
  initialCenter: [number, number];
  type: GroupFormMode;
}

function CirclesWithPane({ group }: { group?: Group }) {
  if (!group?.public_lighting_points) return null;
  return (
    <>
      {group.public_lighting_points.map((point) => {
        const lat = parseFloat(point.latitude);
        const lng = parseFloat(point.longitude);
        if (isNaN(lat) || isNaN(lng)) return null;

        const isCurrentGroup = point.group_id === group.id;
        const fill = {
          fillColor: isCurrentGroup ? 'green' : 'orange',
          color: isCurrentGroup ? 'darkgreen' : 'darkorange',
          weight: 2,
          fillOpacity: 0.7,
          opacity: 1,
          pane: 'circlePane',
        };
        return <Circle key={point.id} center={[lat, lng]} pathOptions={fill} radius={8} />;
      })}
    </>
  );
}

export default function GroupMap({ geoJsonData, group, initialCenter, type }: GroupMapProps) {
  const [paneReady, setPaneReady] = useState<boolean>(false);

  const handlePaneReady = useCallback(() => setPaneReady(true), []);

  return (
    <div className="bg-card rounded-lg border p-4 z-1">
      <GeoJsonMap
        geoJsonData={geoJsonData}
        geoJsonStyle={styleFeatureGeoJsonMap}
        geoJsonOnEachFeature={onEachFeatureGeoJsonMap}
        geoJsonPointToLayer={pointToLayerGeoJsonMap}
        center={initialCenter}
        zoom={13}
        minHeight="500px"
      >
        <CreatePane onReady={handlePaneReady} />
        {type !== GroupFormMode.LIST && paneReady && <CirclesWithPane group={group} />}
      </GeoJsonMap>
      <LegendMap type={type} />
    </div>
  );
}
