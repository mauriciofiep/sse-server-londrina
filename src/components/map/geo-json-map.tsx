'use client';

import React, { useRef } from 'react';
import BaseMap from './base-map';
import { GeoJSON, LayersControl } from 'react-leaflet';
import L, { LatLng, LatLngExpression, Layer, PathOptions } from 'leaflet';
import * as GeoJSONTypes from 'geojson';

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
// Recomenda-se tornar esta interface e o componente genéricos (ex: GeoJsonMapProps<P>)
// para tipar corretamente as propriedades das features GeoJSON nos callbacks.
// Por enquanto, os callbacks usam GeoJSONTypes.Feature (que tem 'properties: any').

/**
 * @interface GeoJsonMapProps
 * @description Props para o componente GeoJsonMap.
 */
interface GeoJsonMapProps {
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
   * @param {GeoJSONTypes.Feature} [feature] - A feature GeoJSON a ser estilizada.
   * @returns {PathOptions} Opções de estilo do Leaflet.
   */
  geoJsonStyle?: (feature?: GeoJSONTypes.Feature) => PathOptions;

  /**
   * @property geoJsonOnEachFeature
   * @description Função chamada para cada feature GeoJSON criada. Útil para adicionar popups, tooltips, etc.
   * @optional
   * @param {GeoJSONTypes.Feature} feature - A feature GeoJSON.
   * @param {Layer} layer - A camada Leaflet criada para a feature.
   */
  geoJsonOnEachFeature?: (feature: GeoJSONTypes.Feature, layer: Layer) => void;

  /**
   * @property geoJsonPointToLayer
   * @description Função para criar camadas personalizadas para features do tipo Ponto.
   * Geralmente usada para renderizar marcadores personalizados (L.Marker, L.CircleMarker, etc.).
   * @optional
   * @param {GeoJSONTypes.Feature<GeoJSONTypes.Point>} feature - A feature GeoJSON do tipo Ponto.
   * @param {LatLng} latlng - A coordenada LatLng do ponto.
   * @returns {Layer} A camada Leaflet a ser adicionada ao mapa.
   */
  geoJsonPointToLayer?: (
    feature: GeoJSONTypes.Feature<GeoJSONTypes.Point>,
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
   * @type {React.ReactNode}
   */
  emptyStateMessage?: React.ReactNode;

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
   * @type {React.ReactNode}
   */
  children?: React.ReactNode;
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
const GeoJsonMap = ({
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
  ...mapOptions
}: GeoJsonMapProps) => {
  /**
   * @private
   * @ref geoJsonLayerRef
   * @description Referência para a camada GeoJSON.
   * No modo de múltiplas camadas, refere-se à primeira camada renderizada.
   * No modo de camada única, refere-se à única camada GeoJSON.
   */
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);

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
          key={layerName}
        >
          <GeoJSON
            ref={index === 0 ? geoJsonLayerRef : null}
            key={`${layerName}-${JSON.stringify(data)}`}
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
      center={center}
      zoom={zoom}
      minHeight={minHeight}
      className={className}
      tileLayerUrl={tileLayerUrl}
      tileLayerAttribution={tileLayerAttribution}
      {...mapOptions}
    >
      {/* Renderização condicional:
          Se 'geoJsonData' é um objeto GeoJSON padrão, renderiza uma única camada GeoJSON.
          Caso contrário, assume que é 'MultiLayerGeoJsonData' e renderiza múltiplas camadas.
      */}
      {isStandardGeoJsonObject(geoJsonData) ? (
        <GeoJSON
          ref={geoJsonLayerRef}
          key={JSON.stringify(geoJsonData)}
          data={geoJsonData}
          style={geoJsonStyle}
          onEachFeature={geoJsonOnEachFeature}
          pointToLayer={geoJsonPointToLayer}
        />
      ) : (
        // Se não for um GeoJsonObject padrão, assume-se que é MultiLayerGeoJsonData.
        // O cast é necessário porque o TypeScript não pode inferir isso automaticamente
        // após a falha do type guard isStandardGeoJsonObject.
        renderMultiLayers(geoJsonData as MultiLayerGeoJsonData)
      )}

      {/* Renderiza quaisquer children adicionais passados para o GeoJsonMap */}
      {children}
    </BaseMap>
  );
};

export default GeoJsonMap;
