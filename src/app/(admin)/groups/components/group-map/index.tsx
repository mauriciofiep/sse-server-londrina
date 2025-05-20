'use client';

import React, { useCallback, useState, useEffect } from 'react';
import * as GeoJSONTypes from 'geojson';
import GeoJsonMap from '~/components/map/geo-json-map';

// import {
//   onEachFeatureGeoJsonMap,
//   pointToLayerGeoJsonMap,
//   styleFeatureGeoJsonMap,
// } from '~/components/map/helpers';
import L from 'leaflet';
import { Circle } from 'react-leaflet';
import { LegendMap } from './components/legend';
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

export default function GroupMap({
  geoJsonData: initialGeoJsonData,
  group,
  initialCenter,
  type,
  onAddPointsToGroup,
}: GroupMapProps) {
  const [paneReady, setPaneReady] = useState<boolean>(false);
  const [processedGeoJsonData, setProcessedGeoJsonData] = useState<GeoJsonCollections | undefined>(
    initialGeoJsonData,
  );

  const handlePaneReady = useCallback(() => setPaneReady(true), []);

  useEffect(() => {
    if (!initialGeoJsonData || !group) {
      setProcessedGeoJsonData(initialGeoJsonData); // Ou undefined/null
      return;
    }

    // Criar uma cópia profunda para não mutar a prop original
    const newGeoJsonData: GeoJsonCollections = JSON.parse(JSON.stringify(initialGeoJsonData));
    const currentGroupId = group.id;
    const currentGroupSubgroupIDs = getAllSubgroupIDs(group);

    // Mapear os pontos que estão listados em `group.public_lighting_points`
    // Chave: physical_point_id, Valor: o objeto GroupPublicLightingPoint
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
          const pointProps = feature.properties as FeatureProperties; // Cast para sua interface atualizada
          const physicalPointId = pointProps.point_id;

          // Resetar flags
          pointProps.isCurrentGroupMember = false;
          pointProps.isMemberOfCurrentGroupSubgroup = false;
          pointProps.belongsToUnrelatedGroup = false;
          pointProps.hasNoGroup = false;

          if (physicalPointId !== undefined && listedPointsMap.has(physicalPointId)) {
            // --- PONTO ESTÁ NA LISTA group.public_lighting_points ---
            const listedPointInfo = listedPointsMap.get(physicalPointId)!;
            const listedPointGroupId = listedPointInfo.group_id;

            if (listedPointGroupId === currentGroupId) {
              pointProps.isCurrentGroupMember = true; // VERDE
            } else if (
              listedPointGroupId !== null &&
              listedPointGroupId !== undefined &&
              currentGroupSubgroupIDs.has(listedPointGroupId)
            ) {
              pointProps.isMemberOfCurrentGroupSubgroup = true; // LARANJA
            }
            // Se estiver na lista, não é 'unrelated' nem 'hasNoGroup' no contexto das flags de destaque.
          } else {
            // --- PONTO NÃO ESTÁ NA LISTA group.public_lighting_points ---
            const originalPointGroupId = pointProps.group; // Grupo original do GeoJSON

            if (originalPointGroupId === null || originalPointGroupId === undefined) {
              // Não está na lista E seu grupo original é nulo.
              pointProps.hasNoGroup = true; // ESTADO PARA PONTOS SEM GRUPO ORIGINAL
            } else {
              // Não está na lista E tem um grupo original.
              if (
                originalPointGroupId !== currentGroupId &&
                !currentGroupSubgroupIDs.has(originalPointGroupId)
              ) {
                // Grupo original não é o atual nem subgrupo.
                pointProps.belongsToUnrelatedGroup = true; // X VERMELHO
              }
              // Se não se encaixar no if acima (não está na lista, mas era originalmente do grupo atual
              // ou de um subgrupo), todas as flags de destaque permanecem false (CINZA PADRÃO).
            }
          }
        }
      });
    }
    setProcessedGeoJsonData(newGeoJsonData);
  }, [initialGeoJsonData, group]);

  const customPointToLayer = useCallback(
    (
      feature: GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>,
      latlng: L.LatLng,
    ): L.Layer => {
      const props = feature.properties;
      const circleStyle: L.CircleMarkerOptions = {
        radius: 6,
        weight: 2,
        opacity: 0.8,
        fillOpacity: 1,
        // Cor padrão ou baseada em alguma propriedade simples, se necessário
        fillColor: props?.luminaire_model_color || '#d5d8c7', // Exemplo: azul bootstrap
        color: props?.luminaire_model_color ? props.luminaire_model_color : '#302c25', // Exemplo: azul mais escuro
      };

      // Prepara as opções do pane
      const paneOption: { pane?: string } = {};
      if (paneReady) {
        paneOption.pane = 'circlePane';
      }

      let marker: L.Layer;

      if (props.belongsToUnrelatedGroup) {
        marker = L.marker(latlng, {
          icon: BELONGS_TO_OTHER_GROUPS,
          ...paneOption,
        });
      } else {
        marker = L.circleMarker(latlng, {
          ...circleStyle,
          ...paneOption,
        });
      }

      // const marker = L.circleMarker(latlng, pathOptions);
      let popupContent = ``;
      if (props?.tag) popupContent += `<b>Tag: ${props.tag}</b>`;
      else if (props?.point_id) popupContent += `<b>Ponto ID: ${props.point_id}</b>`;
      else popupContent += `<b>Detalhes do Ponto</b>`;

      if (props?.layer) popupContent += `<br>Tipo: ${props.layer}`;
      if (props?.point_type !== undefined) popupContent += `<br>Tipo Ponto: ${props.point_type}`; // Adicionar mapeamento para nome se necessário
      if (props?.group !== undefined) popupContent += `<br>Grupo Original: ${props.group}`;

      if (props?.isCurrentGroupMember)
        popupContent += `<br><strong style="color:green;">No grupo atual</strong>`;

      marker.bindPopup(popupContent);
      return marker;
    },
    [paneReady],
  );

  const handlePolygonSelection = useCallback(
    (selectedFeatures: GeoJSONTypes.Feature<GeoJSONTypes.Point, FeatureProperties>[]) => {
      console.log('Pontos selecionados pelo polígono:', selectedFeatures);
      const newPointsToAdd = selectedFeatures.filter((sf) => {
        if (!sf.properties) return false;
        const physicalPointId = sf.properties.point_id;
        if (physicalPointId === undefined) return false;

        // Não adicionar se já estiver marcado como 'isCurrentGroupMember'
        // OU se já estiver na lista de public_lighting_points (para cobrir o caso 'isAssociatedWithOtherGroup' também)
        if (sf.properties.isCurrentGroupMember) return false;
        if (
          group?.public_lighting_points &&
          group.public_lighting_points.some((gp) => gp.id === physicalPointId)
        ) {
          return false;
        }
        return true;
      });

      if (newPointsToAdd.length > 0) {
        if (onAddPointsToGroup) {
          onAddPointsToGroup(newPointsToAdd);
        } else {
          console.log(`pontos selecionados: `, newPointsToAdd);
        }
      } else {
        console.log(
          'Nenhum ponto novo selecionado para adicionar (ou já estão associados ao grupo).',
        );
      }
    },
    [group, onAddPointsToGroup],
  );

  if (!processedGeoJsonData && type === GroupFormMode.LIST && !onAddPointsToGroup) {
    return (
      <div className="bg-card rounded-lg border p-4 text-center">Carregando dados do mapa...</div>
    );
  }

  return (
    <div className="bg-card rounded-lg border p-4 z-1">
      <GeoJsonMap<FeatureProperties>
        geoJsonData={processedGeoJsonData}
        // geoJsonStyle={styleFeatureGeoJsonMap}
        // geoJsonOnEachFeature={onEachFeatureGeoJsonMap}
        geoJsonPointToLayer={customPointToLayer}
        center={initialCenter}
        zoom={13}
        minHeight="500px"
        enablePolygonSelection={type === GroupFormMode.EDIT}
        onPolygonSelect={handlePolygonSelection}
      >
        <CreatePane onReady={handlePaneReady} />
        {type !== GroupFormMode.LIST && paneReady && <CirclesWithPane group={group} />}
      </GeoJsonMap>
      <LegendMap type={type} />
    </div>
  );
}
