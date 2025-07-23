/**
 * GeoServerMap - Componente de mapa interativo com integração ao GeoServer
 *
 * Este componente renderiza um mapa Leaflet com camadas WMS do GeoServer, oferecendo funcionalidades
 * de interação como clique em features e desenho de polígonos. Ele combina vários subcomponentes
 * especializados para criar uma experiência de mapa completa.
 *
 * @component
 * @example
 * <GeoServerMap
 *   center={[-15.795, -47.895]}
 *   zoom={12}
 *   layerDefinitions={[
 *     {
 *       key: 'base-layer',
 *       typeName: 'namespace:layer_name',
 *       style: 'default',
 *       isClickable: true
 *     }
 *   ]}
 *   onPointClick={(feature) => console.log(feature)}
 *   enableDrawing={true}
 *   onPolygonChange={(wkt) => console.log(wkt)}
 * />
 *
 * @param {Object} props - Propriedades do componente
 * @param {[number, number]} props.center - Coordenadas [lat, lng] do centro do mapa
 * @param {number} props.zoom - Nível inicial de zoom do mapa
 * @param {string} [props.minHeight='400px'] - Altura mínima do container do mapa
 * @param {Array<GeoServerLayer>} props.layerDefinitions - Configurações das camadas do GeoServer
 * @param {string} [props.geoServerUrl=config.geoserver.url] - URL base do GeoServer
 * @param {(feature: GeoJSON.Feature | null) => void} [props.onPointClick] - Callback para cliques em features
 * @param {boolean} [props.enableDrawing=false] - Habilita ferramentas de desenho
 * @param {boolean} [props.readOnly=false] - Modo somente leitura (desativa interações)
 * @param {(wkt: string) => void} [props.onPolygonChange] - Callback para alterações em polígonos desenhados
 * @param {...BaseMapProps} rest - Outras propriedades passadas para o BaseMap
 *
 * @returns {JSX.Element} Componente de mapa configurado
 */
'use client';

import 'leaflet-draw/dist/leaflet.draw.css';
import { useMemo } from 'react';
import { config } from '~/configs/config';
import { GeoServerMapProps } from '~/interfaces/geoserver-map';
import BaseMap from '../base-map';
import { ClickHandler, DrawHandler } from './components';
import { SmoothWmsLayer } from './components/smooth-wms-layer';

const GeoServerMap = ({
  center,
  zoom,
  minHeight = '400px',
  layerDefinitions,
  geoServerUrl = config.geoserver.url,
  onPointClick,
  enableDrawing = false,
  readOnly = false,
  onPolygonChange,
  ...rest
}: GeoServerMapProps) => {
  /**
   * Identifica a camada clicável (se existir)
   * @type {GeoServerLayer | undefined}
   */
  const clickableLayer = useMemo(
    () => layerDefinitions.find((layer) => layer.clickable),
    [layerDefinitions],
  );

  return (
    <BaseMap center={center} zoom={zoom} minHeight={minHeight} {...rest}>
      {/* Renderiza todas as layers usando SmoothWmsLayer em ordem do zIndex */}
      {layerDefinitions
        .sort((a, b) => (a.order || 1) - (b.order || 1))
        .map((layer) => (
          <SmoothWmsLayer
            key={layer.key}
            url={geoServerUrl}
            layer={layer}
            transitionDuration={300}
          />
        ))}

      {/* Renderiza ferramentas de desenho quando habilitado */}
      {!readOnly && enableDrawing && onPolygonChange && (
        <DrawHandler onPolygonChange={onPolygonChange} />
      )}

      {/* Configura o handler de cliques quando há camada clicável */}
      {!readOnly && onPointClick && clickableLayer && (
        <ClickHandler
          onPointClick={onPointClick}
          url={geoServerUrl}
          typeName={clickableLayer.typeName}
          geometryField={clickableLayer.geometryField}
          srid={clickableLayer.srid}
        />
      )}
    </BaseMap>
  );
};

export default GeoServerMap;
