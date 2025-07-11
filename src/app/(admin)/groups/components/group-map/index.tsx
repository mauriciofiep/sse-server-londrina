'use client';

import React, { useCallback, useState, useEffect } from 'react';
import * as GeoJSONTypes from 'geojson';
import GeoJsonMap from '~/components/map/geo-json-map';

import L from 'leaflet';
import { LegendMap } from '../group-form/components/legend';
import { CreatePane } from './components/create-pane';
import { BELONGS_TO_OTHER_GROUPS } from '../../helpers/map-icons';
import { getAllSubgroupIDs } from '../../helpers/get-all-subgroups-ids';
import { Group, GroupFormMode, GroupPublicLightingPoint } from '~/interfaces/group';
import { GeoJsonCollections, FeatureProperties } from '~/interfaces/geojson-map';
interface GroupMapProps {
  geoJsonData?: GeoJsonCollections;
  group?: Group;
  initialCenter: [number, number];
  type: GroupFormMode;
  onAddPointsToGroup?: (
    selectedPoints: GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>[],
  ) => void;
  onRemovePointFromGroup?: (pointId: number) => void;
}

export default function GroupMap({
  geoJsonData: initialGeoJsonData,
  group,
  initialCenter,
  type,
  onAddPointsToGroup,
  onRemovePointFromGroup,
}: GroupMapProps) {
  const [paneReady, setPaneReady] = useState<boolean>(false);
  const [processedGeoJsonData, setProcessedGeoJsonData] = useState<GeoJsonCollections | undefined>(
    initialGeoJsonData,
  );

  const handlePaneReady = useCallback(() => setPaneReady(true), []);

  useEffect(() => {
    if (!initialGeoJsonData) {
      // Adicionado para clareza, se não houver dados base
      setProcessedGeoJsonData(undefined);
      return;
    }

    const newGeoJsonData: GeoJsonCollections = JSON.parse(JSON.stringify(initialGeoJsonData));

    if (!group || !group.id) {
      // Lógica para quando não há grupo definido
      for (const layerName in newGeoJsonData) {
        const featureCollection = newGeoJsonData[layerName];
        featureCollection.features.forEach((feature) => {
          if (feature.properties) {
            const pointProps = feature.properties as FeatureProperties;
            pointProps.isCurrentGroupMember = false;
            pointProps.isMemberOfCurrentGroupSubgroup = false;
            pointProps.belongsToUnrelatedGroup =
              type === GroupFormMode.LIST ? false : pointProps.group ? true : false;
            pointProps.hasNoGroup =
              feature.properties.group === null || feature.properties.group === undefined;
          }
        });
      }
      setProcessedGeoJsonData(newGeoJsonData);
      return;
    }

    const currentGroupId = group.id; // group.id já foi verificado acima
    const currentGroupSubgroupIDs = getAllSubgroupIDs(group);

    const listedPointsMap = new Map<number, GroupPublicLightingPoint>();
    if (group.public_lighting_points) {
      group.public_lighting_points.forEach((p) => {
        if (p.id !== undefined) {
          listedPointsMap.set(p.id, p);
        }
      });
    }

    for (const layerName in newGeoJsonData) {
      const featureCollection = newGeoJsonData[layerName];
      featureCollection.features.forEach((feature) => {
        if (feature.properties) {
          const pointProps = feature.properties as FeatureProperties;
          const physicalPointId = pointProps.point_id;

          pointProps.isCurrentGroupMember = false;
          pointProps.isMemberOfCurrentGroupSubgroup = false;
          pointProps.belongsToUnrelatedGroup = false;
          pointProps.hasNoGroup = false;

          if (physicalPointId === undefined) return;

          if (listedPointsMap.has(physicalPointId)) {
            pointProps.isCurrentGroupMember = true;
            return;
          }

          const originalPointGroupId = pointProps.group;

          if (originalPointGroupId === null || originalPointGroupId === undefined) {
            pointProps.hasNoGroup = true;
          } else if (originalPointGroupId === currentGroupId) {
            // Ponto foi removido do grupo atual
            pointProps.hasNoGroup = true;
          } else if (currentGroupSubgroupIDs.has(originalPointGroupId)) {
            pointProps.isMemberOfCurrentGroupSubgroup = true;
          } else {
            pointProps.belongsToUnrelatedGroup = true;
          }
        }
      });
    }

    setProcessedGeoJsonData(newGeoJsonData);
  }, [initialGeoJsonData, group, type]);

  const createPopupContent = (props: FeatureProperties) => {
    let popupContent = ``;
    if (props?.tag) popupContent += `<b>Tag: ${props.tag}</b>`;
    else if (props?.point_id) popupContent += `<b>Ponto ID: ${props.point_id}</b>`;
    else popupContent += `<b>Detalhes do Ponto</b>`;

    if (props?.layer) popupContent += `<br>Tipo: ${props.layer}`;
    if (props?.point_type !== undefined) popupContent += `<br>Tipo Ponto: ${props.point_type}`;
    if (props?.group !== undefined) popupContent += `<br>Grupo Original: ${props.group}`;

    if (props?.isCurrentGroupMember) {
      popupContent += `<br><strong style="color:green;">No grupo atual</strong>`;
    } else if (props?.isMemberOfCurrentGroupSubgroup) {
      popupContent += `<br><strong style="color:orange;">No subgrupo do grupo atual</strong>`;
    } else if (props?.belongsToUnrelatedGroup) {
      popupContent += `<br><strong style="color:red;">Pertence a outro grupo</strong>`;
    } else if (props?.hasNoGroup) {
      popupContent += `<br><em>Sem grupo associado</em>`;
    }

    return popupContent;
  };

  const customPointToLayer = useCallback(
    (
      feature: GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>,
      latlng: L.LatLng,
    ): L.Layer => {
      const props = feature.properties;

      // Prepara as opções do pane
      const paneOption: { pane?: string } = paneReady ? { pane: 'circlePane' } : {};

      if (props.belongsToUnrelatedGroup) {
        const marker = L.marker(latlng, {
          icon: BELONGS_TO_OTHER_GROUPS,
          ...paneOption,
        });

        marker.bindPopup(createPopupContent(props));
        return marker;
      }

      const circleStyle: L.CircleMarkerOptions = {
        radius: 6,
        weight: 2,
        opacity: 0.9,
        fillOpacity: 1,
        fillColor: props?.luminaire_model_color || '#e2e2e2',
        color: props?.luminaire_model_color ? props.luminaire_model_color : '#fc3636',
        ...paneOption,
      };

      if (props.isCurrentGroupMember) {
        circleStyle.fillColor = '#006400';
        circleStyle.color = '#006400';
        // circleStyle.weight = 2;
      } else if (props.isMemberOfCurrentGroupSubgroup) {
        circleStyle.fillColor = '#FF8C00';
        circleStyle.color = '#FF8C00';
        // circleStyle.weight = 2;
      }

      const marker = L.circleMarker(latlng, circleStyle);
      marker.bindPopup(createPopupContent(props));
      return marker;
    },
    [paneReady],
  );

  const handlePolygonDeleted = useCallback(
    (deletedFeatures: GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>[]) => {
      if (!onRemovePointFromGroup) return;

      deletedFeatures.forEach((feature) => {
        if (feature.properties && feature.properties.point_id !== undefined) {
          onRemovePointFromGroup(feature.properties.point_id as number);
        }
      });
    },
    [onRemovePointFromGroup],
  );

  const handlePolygonSelected = useCallback(
    (selectedFeatures: GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>[]) => {
      if (!onAddPointsToGroup) return;

      const newPointsToAdd = selectedFeatures.filter((sf) => {
        if (!sf.properties) return false;
        return sf.properties.point_id !== undefined && !sf.properties.isCurrentGroupMember;
      });

      if (newPointsToAdd.length > 0) {
        onAddPointsToGroup(newPointsToAdd);
      }
    },
    [onAddPointsToGroup],
  );

  if (!processedGeoJsonData && type === GroupFormMode.LIST && !onAddPointsToGroup) {
    return (
      <div className="bg-card rounded-lg border p-4 text-center">Carregando dados do mapa...</div>
    );
  }

  const customOnEachFeature = (
    feature: GeoJSONTypes.Feature<GeoJSONTypes.Geometry, FeatureProperties>,
    layer: L.Layer,
  ) => {
    if (type !== GroupFormMode.EDIT && type !== GroupFormMode.CREATE) return;

    const props = feature.properties;
    if (!props || props.point_id === undefined) return;

    layer.off('click');
    layer.on('click', () => {
      if (props.isCurrentGroupMember && onRemovePointFromGroup) {
        onRemovePointFromGroup(props.point_id as number);
      } else if (onAddPointsToGroup) {
        onAddPointsToGroup([
          feature as GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>,
        ]);
      }
    });
  };

  return (
    <div className="bg-card rounded-lg border p-4 z-1">
      <GeoJsonMap<FeatureProperties>
        geoJsonData={processedGeoJsonData}
        // geoJsonStyle={styleFeatureGeoJsonMap}
        geoJsonOnEachFeature={customOnEachFeature}
        geoJsonPointToLayer={customPointToLayer}
        center={initialCenter}
        zoom={13}
        minHeight="500px"
        enablePolygonSelection={type === GroupFormMode.EDIT || type === GroupFormMode.CREATE}
        onPolygonSelected={handlePolygonSelected}
        onPolygonDeleted={handlePolygonDeleted}
      >
        <CreatePane onReady={handlePaneReady} />
      </GeoJsonMap>
      <LegendMap type={type} />
    </div>
  );
}
