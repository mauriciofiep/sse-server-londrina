'use client';

import React, { ReactNode, useRef } from 'react';
import BaseMap from './base-map';
import * as GeoJSONTypes from 'geojson';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';

import { EditControl } from 'react-leaflet-draw';
import { point as turfPoint } from '@turf/helpers';
import { GeoJSON, LayersControl, FeatureGroup } from 'react-leaflet';
import L, { LatLng, LatLngExpression, Layer, PathOptions, DrawEvents } from 'leaflet';

import 'leaflet-draw/dist/leaflet.draw.css';

/**
 * @interface MultiLayerGeoJsonData
 * @description Define a estrutura para fornecer múltiplas camadas GeoJSON nomeadas.
 * Cada chave é o nome da camada e o valor é um objeto GeoJSON padrão.
 * @example
 * const data = {
 *   alerts: { type: "FeatureCollection", features: [...] },
 *   occurrences: { type: "FeatureCollection", features: [...] }
 * }
 */
interface MultiLayerGeoJsonData {
  [layerName: string]: GeoJSONTypes.GeoJsonObject;
}

/**
 * @interface GeoJsonMapProps
 * @description Props para o componente GeoJsonMap.
 * @template P - Tipo para as propriedades das features GeoJSON.
 */
interface GeoJsonMapProps<P = GeoJSONTypes.GeoJsonProperties> {
  /**
   * @property geoJsonData
   * @description Os dados GeoJSON a serem renderizados.
   * Pode ser um único objeto GeoJSON padrão (ex: FeatureCollection, Feature)
   * ou um objeto {@link MultiLayerGeoJsonData} para múltiplas camadas nomeadas.
   * @optional
   * @type {GeoJSONTypes.GeoJsonObject | MultiLayerGeoJsonData}
   */
  geoJsonData?: GeoJSONTypes.GeoJsonObject | MultiLayerGeoJsonData;

  /**
   * @property geoJsonStyle
   * @description Função para estilizar as features GeoJSON (exceto pontos, que são geralmente tratados por `geoJsonPointToLayer`).
   * @optional
   * @param {GeoJSONTypes.Feature<GeoJSONTypes.Geometry, P>} [feature] - A feature GeoJSON a ser estilizada.
   * @returns {PathOptions} Opções de estilo do Leaflet.
   */
  geoJsonStyle?: (feature?: GeoJSONTypes.Feature<GeoJSONTypes.Geometry, P>) => PathOptions;

  /**
   * @property geoJsonOnEachFeature
   * @description Função chamada para cada feature GeoJSON criada. Útil para adicionar popups, tooltips, etc.
   * @optional
   * @param {GeoJSONTypes.Feature<GeoJSONTypes.Geometry, P>} feature - A feature GeoJSON.
   * @param {Layer} layer - A camada Leaflet criada para a feature.
   */
  geoJsonOnEachFeature?: (
    feature: GeoJSONTypes.Feature<GeoJSONTypes.Geometry, P>,
    layer: Layer,
  ) => void;

  /**
   * @property geoJsonPointToLayer
   * @description Função para criar camadas personalizadas para features do tipo Ponto.
   * Geralmente usada para renderizar marcadores personalizados (L.Marker, L.CircleMarker, etc.).
   * @optional
   * @param {GeoJSONTypes.Feature<GeoJSONTypes.Point, P>} feature - A feature GeoJSON do tipo Ponto.
   * @param {LatLng} latlng - A coordenada LatLng do ponto.
   * @returns {Layer} A camada Leaflet a ser adicionada ao mapa.
   */
  geoJsonPointToLayer?: (
    feature: GeoJSONTypes.Feature<GeoJSONTypes.Point, P>,
    latlng: LatLng,
  ) => Layer;

  /**
   * @property center
   * @description O centro inicial do mapa.
   * @type {LatLngExpression}
   */
  center: LatLngExpression;

  /**
   * @property zoom
   * @description O nível de zoom inicial do mapa.
   * @type {number}
   */
  zoom: number;

  /**
   * @property minHeight
   * @description Altura mínima para o contêiner do mapa.
   * @optional
   * @default '400px'
   * @type {string}
   */
  minHeight?: string;

  /**
   * @property className
   * @description Classes CSS adicionais para o contêiner do mapa.
   * @optional
   * @type {string}
   */
  className?: string;

  /**
   * @property emptyStateMessage
   * @description Conteúdo a ser exibido quando `geoJsonData` não é fornecido ou está vazio.
   * @optional
   * @default <p className="text-gray-500">Nenhum dado GeoJSON disponível.</p>
   * @type {ReactNode}
   */
  emptyStateMessage?: ReactNode;

  /**
   * @property tileLayerUrl
   * @description URL do template para o tile layer (camada de base do mapa).
   * Se não fornecido, o `BaseMap` pode usar um padrão.
   * @optional
   * @type {string}
   */
  tileLayerUrl?: string;

  /**
   * @property tileLayerAttribution
   * @description Texto de atribuição para o tile layer.
   * Se não fornecido, o `BaseMap` pode usar um padrão.
   * @optional
   * @type {string}
   */
  tileLayerAttribution?: string;

  /**
   * @property children
   * @description Permite passar outros componentes React Leaflet como filhos do `BaseMap`.
   * @optional
   * @type {ReactNode}
   */
  children?: ReactNode;

  /**
   * @property enablePolygonSelection
   * @description Habilita a ferramenta de desenho de polígono para seleção de pontos.
   * @optional
   * @default false
   * @type {boolean}
   */
  enablePolygonSelection?: boolean;

  /**
   * @property showLayersControl
   * @description Controla a exibição do controle de camadas quando múltiplas camadas GeoJSON são fornecidas.
   * Se `true` (padrão), o LayersControl é exibido.
   * Se `false`, as camadas são renderizadas diretamente sem o controle.
   * @optional
   * @default true
   * @type {boolean}
   */
  showLayersControl?: boolean;

  /**
   * @property onPolygonSelect
   * @description Callback chamado com as features de Ponto selecionadas após o desenho de um
   * polígono.
   * Ativado apenas se `enablePolygonSelection` for `true`.
   * @optional
   * @param {GeoJSONTypes.Feature<GeoJSONTypes.Point, P>[]} selectedFeatures - Array de features de
   * Ponto GeoJSON selecionadas.
   */
  onPolygonSelected?: (selectedFeatures: GeoJSONTypes.Feature<GeoJSONTypes.Point, P>[]) => void;

  /**
   * @property onPolygonDelet
   * @description Callback chamado com as features de Ponto que estavam dentro de um polígono
   * deletado.
   * Útil para reverter uma seleção em massa.
   * Ativado apenas se `enablePolygonSelection` for `true`.
   * @optional
   * @param {GeoJSONTypes.Feature<GeoJSONTypes.Point, P>[]} clearedFeatures - Array de features de
   * Ponto GeoJSON que estavam no polígono deletado.
   */
  onPolygonDeleted?: (clearedFeatures: GeoJSONTypes.Feature<GeoJSONTypes.Point, P>[]) => void;
}

/**
 * @function isStandardGeoJsonObject
 * @description Type guard para verificar se os dados fornecidos são um objeto GeoJSON padrão.
 * Um objeto GeoJSON padrão deve ter uma propriedade 'type' (ex: "FeatureCollection", "Feature", "Point").
 * @param {unknown} data - Os dados a serem verificados.
 * @returns {boolean} `true` se os dados são um objeto GeoJSON padrão, `false` caso contrário.
 */
const isStandardGeoJsonObject = (data: unknown): data is GeoJSONTypes.GeoJsonObject => {
  // Verifica se 'data' é um objeto e não nulo.
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  // Verifica se a propriedade 'type' existe no objeto e é uma string.
  return 'type' in data && typeof (data as { type: unknown }).type === 'string';
};

/**
 * @component GeoJsonMap
 * @description Um componente React para renderizar mapas Leaflet com dados GeoJSON.
 * Utiliza um componente `BaseMap` subjacente e pode exibir uma única camada GeoJSON
 * ou múltiplas camadas GeoJSON nomeadas com um controle de camadas.
 *
 * @param {GeoJsonMapProps} props - As props para o componente.
 *
 * @example
 * // Para uma única camada GeoJSON
 * <GeoJsonMap
 *   center={[-23, -46]}
 *   zoom={10}
 *   geoJsonData={myFeatureCollection}
 *   geoJsonPointToLayer={(feature, latlng) => L.marker(latlng)}
 * />
 *
 * // Para múltiplas camadas GeoJSON
 * const multiLayerData = {
 *   pointsOfInterest: { type: "FeatureCollection", features: [...] },
 *   boundaries: { type: "Feature", geometry: {...} }
 * };
 * <GeoJsonMap
 *   center={[-23, -46]}
 *   zoom={10}
 *   geoJsonData={multiLayerData}
 * />
 */

const GeoJsonMap = <P extends GeoJSONTypes.GeoJsonProperties = GeoJSONTypes.GeoJsonProperties>({
  geoJsonData,
  geoJsonStyle,
  geoJsonOnEachFeature,
  geoJsonPointToLayer,
  center,
  zoom,
  minHeight = '400px',
  className = '',
  emptyStateMessage = <p className="text-gray-500">Nenhum dado GeoJSON disponível.</p>,
  tileLayerUrl,
  tileLayerAttribution,
  children,
  enablePolygonSelection = false,
  showLayersControl = false,
  onPolygonSelected,
  onPolygonDeleted,
  ...restMapOptions
}: GeoJsonMapProps<P>) => {
  /**
   * @private
   * @ref geoJsonLayerRef
   * @description Referência para a camada GeoJSON.
   * No modo de múltiplas camadas, refere-se à primeira camada renderizada.
   * No modo de camada única, refere-se à única camada GeoJSON.
   */
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Lida com o estado vazio se nenhum dado GeoJSON for fornecido ou se estiver vazio.
  if (!geoJsonData || (typeof geoJsonData === 'object' && Object.keys(geoJsonData).length === 0)) {
    return (
      <div
        className={`h-full w-full flex items-center justify-center bg-gray-100 ${className}`}
        style={{ minHeight }}
      >
        {emptyStateMessage}
      </div>
    );
  }

  /**
   * @private
   * @function findPointsInPolygon
   * @description Encontra todas as features de Ponto GeoJSON que estão dentro de uma camada de polígono Leaflet ou um array delas.
   * @param {L.Polygon | L.Polygon[]} polygonLayers - A camada de polígono Leaflet ou um array de camadas de polígono.
   * @returns {GeoJSONTypes.Feature<GeoJSONTypes.Point, P>[]} Um array único de features de Ponto selecionadas.
   */
  const findPointsInPolygon = (
    polygonLayers: L.Polygon | L.Polygon[],
  ): GeoJSONTypes.Feature<GeoJSONTypes.Point, P>[] => {
    const layers = Array.isArray(polygonLayers) ? polygonLayers : [polygonLayers];
    const selectedPoints: GeoJSONTypes.Feature<GeoJSONTypes.Point, P>[] = [];

    /**
     * @private
     * @function processGeoJsonLayerForSelectionInternal // Renomeada para clareza, ou pode ser aninhada
     * @description Itera sobre um objeto GeoJSON (FeatureCollection ou Feature)
     * e adiciona pontos que estão dentro do drawnPolygonFeature à lista selectedPoints.
     * @param {GeoJSONTypes.GeoJsonObject | undefined} dataToProcess - O GeoJSON a ser processado.
     */
    const processGeoJsonLayerForSelectionInternal = (
      dataToProcess: GeoJSONTypes.GeoJsonObject | undefined,
      drawnPolygonFeature: GeoJSONTypes.Feature<GeoJSONTypes.Polygon>,
    ) => {
      if (!dataToProcess) return;

      if (dataToProcess.type === 'FeatureCollection') {
        const featureCollection = dataToProcess as GeoJSONTypes.FeatureCollection<
          GeoJSONTypes.Geometry,
          P
        >;
        featureCollection.features.forEach((feature) => {
          if (feature.geometry?.type === 'Point') {
            const pointFeature = feature as GeoJSONTypes.Feature<GeoJSONTypes.Point, P>;
            const turfPt = turfPoint(pointFeature.geometry.coordinates);
            if (booleanPointInPolygon(turfPt, drawnPolygonFeature.geometry)) {
              selectedPoints.push(pointFeature);
            }
          }
        });
      } else if (dataToProcess.type === 'Feature') {
        const feature = dataToProcess as GeoJSONTypes.Feature<GeoJSONTypes.Geometry, P>;
        if (feature.geometry && feature.geometry.type === 'Point') {
          const pointFeature = feature as GeoJSONTypes.Feature<GeoJSONTypes.Point, P>;
          const turfPt = turfPoint(pointFeature.geometry.coordinates);
          if (booleanPointInPolygon(turfPt, drawnPolygonFeature.geometry)) {
            selectedPoints.push(pointFeature);
          }
        }
      }
    };

    for (const polygonLayer of layers) {
      const drawnPolygonFeature =
        polygonLayer.toGeoJSON() as GeoJSONTypes.Feature<GeoJSONTypes.Polygon>;

      if (geoJsonData) {
        if (isStandardGeoJsonObject(geoJsonData)) {
          processGeoJsonLayerForSelectionInternal(geoJsonData, drawnPolygonFeature);
        } else {
          Object.values(geoJsonData as MultiLayerGeoJsonData).forEach((layerGeoJson) => {
            processGeoJsonLayerForSelectionInternal(layerGeoJson, drawnPolygonFeature);
          });
        }
      }
    }

    return selectedPoints;
  };

  /**
   * @private
   * @function handlePolygonCreated
   * @description Chamado quando um polígono é desenhado/criado no mapa.
   * Identifica os pontos GeoJSON dentro do polígono desenhado e invoca
   * o callback onPolygonSelected com uma lista única desses pontos.
   *
   * @param {DrawEvents.Created} e - O evento de criação do Leaflet Draw.
   */
  const handlePolygonCreated = (e: DrawEvents.Created) => {
    if (!onPolygonSelected) return;

    const drawnLayer = e.layer as L.Polygon;
    const selectedPoints = findPointsInPolygon(drawnLayer);
    onPolygonSelected(selectedPoints);
  };

  /**
   * @private
   * @function handlePolygonEdited
   * @description Chamado quando um ou mais polígonos existentes são editados no mapa. Identifica
   * os pontos GeoJSON dentro de todas as camadas de polígono editadas e invoca o callback
   * onPolygonSelected com uma lista única desses pontos.
   *
   * @param {DrawEvents.Edited} e - O evento de edição do Leaflet Draw. Contém as camadas que foram
   * modificadas.
   */
  const handlePolygonEdited = (e: DrawEvents.Edited) => {
    if (!onPolygonSelected) return;
    const editedLayers = e.layers.getLayers() as L.Polygon[];
    const selectedPoints = findPointsInPolygon(editedLayers);

    onPolygonSelected(selectedPoints);
  };

  /**
   * @private
   * @function handlePolygonDeleted
   * @description Chamado quando um ou mais polígonos são deletados do mapa. Identifica os pontos
   * GeoJSON que estavam dentro das camadas de polígono deletadas e invoca o callback
   * onPolygonDeleted com uma lista única desses pontos.
   *
   * @param {DrawEvents.Deleted} e - O evento de deleção do Leaflet Draw. Contém as camadas que
   * foram removidas.
   */
  const handlePolygonDeleted = (e: DrawEvents.Deleted) => {
    if (!onPolygonDeleted) return;

    const deletedLayers = e.layers.getLayers() as L.Polygon[];
    const allClearedPoints = findPointsInPolygon(deletedLayers);

    onPolygonDeleted(allClearedPoints);
  };

  /**
   * @private
   * @function renderMultiLayers
   * @description Renderiza múltiplas camadas GeoJSON dentro de um `LayersControl`.
   * @param {MultiLayerGeoJsonData} layersData - Os dados das múltiplas camadas.
   * @returns {React.ReactElement} O componente LayersControl com as camadas GeoJSON.
   */
  const renderMultiLayers = (layersData: MultiLayerGeoJsonData) => (
    <LayersControl position="topright">
      {Object.entries(layersData).map(([layerName, data], index) => (
        <LayersControl.Overlay
          name={layerName.charAt(0).toUpperCase() + layerName.slice(1)}
          checked
          key={`layer-${layerName}-${index}`}
        >
          <GeoJSON
            ref={index === 0 ? geoJsonLayerRef : null}
            key={`geo-${layerName}-${JSON.stringify(data)}`}
            data={data}
            style={geoJsonStyle}
            onEachFeature={geoJsonOnEachFeature}
            pointToLayer={geoJsonPointToLayer}
          />
        </LayersControl.Overlay>
      ))}
    </LayersControl>
  );

  return (
    <BaseMap
      ref={mapRef}
      center={center}
      zoom={zoom}
      minHeight={minHeight}
      className={className}
      tileLayerUrl={tileLayerUrl}
      tileLayerAttribution={tileLayerAttribution}
      {...restMapOptions}
    >
      {enablePolygonSelection && (
        <FeatureGroup>
          <EditControl
            position="topright"
            onCreated={handlePolygonCreated}
            onEdited={handlePolygonEdited}
            onDeleted={handlePolygonDeleted}
            draw={{
              polygon: {
                allowIntersection: false,
                shapeOptions: {
                  color: '#007bff',
                  weight: 2,
                  fillOpacity: 0.2,
                },
              },
              rectangle: false,
              circle: false,
              marker: false,
              circlemarker: false,
              polyline: false,
            }}
            edit={{
              remove: true,
            }}
          />
        </FeatureGroup>
      )}
      {/* Renderização condicional:
          Se 'geoJsonData' é um objeto GeoJSON padrão, renderiza uma única camada GeoJSON.
          Caso contrário, assume que é 'MultiLayerGeoJsonData' e renderiza múltiplas camadas.
      */}
      {geoJsonData && isStandardGeoJsonObject(geoJsonData) && (
        <GeoJSON
          ref={geoJsonLayerRef}
          data={geoJsonData}
          style={geoJsonStyle}
          onEachFeature={geoJsonOnEachFeature}
          pointToLayer={geoJsonPointToLayer}
        />
      )}

      {geoJsonData &&
        !isStandardGeoJsonObject(geoJsonData) &&
        (showLayersControl
          ? // Se showLayersControl for true, renderiza com o LayersControl
            renderMultiLayers(geoJsonData as MultiLayerGeoJsonData)
          : // Se showLayersControl for false, renderiza cada camada GeoJSON diretamente
            Object.entries(geoJsonData as MultiLayerGeoJsonData).map(([layerName, data], index) => (
              <GeoJSON
                ref={index === 0 ? geoJsonLayerRef : null}
                key={`geo-${layerName}-${JSON.stringify(data)}`}
                data={data}
                style={geoJsonStyle}
                onEachFeature={geoJsonOnEachFeature}
                pointToLayer={geoJsonPointToLayer}
              />
            )))}

      {/* Renderiza quaisquer children adicionais passados para o GeoJsonMap */}
      {children}
    </BaseMap>
  );
};

export default GeoJsonMap;
