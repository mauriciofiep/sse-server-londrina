/**
 * GeoServerMap - Componente de mapa interativo com integração ao GeoServer
 *
 * Este componente renderiza um mapa Leaflet com camadas WMS do GeoServer, oferecendo funcionalidades
 * de interação como clique em features e desenho de polígonos. Implementa um sistema de busca cascata
 * que consulta múltiplas camadas clicáveis por ordem de prioridade, retornando a feature da camada
 * de maior prioridade que contém dados no ponto clicado.
 *
 * @component
 * @example
 * <GeoServerMap
 *   center={[-15.795, -47.895]}
 *   zoom={12}
 *   layerDefinitions={[
 *     {
 *       key: 'lighting-points',
 *       typeName: 'cml_londrina:vw_public_lighting_points',
 *       style: 'public_lighting_style',
 *       name: 'Pontos IP',
 *       order: 1,
 *       clickable: true,
 *       geometryField: 'geom',
 *       srid: 4326
 *     },
 *     {
 *       key: 'alerts',
 *       typeName: 'cml_londrina:vw_alert_points',
 *       style: 'alert_points',
 *       name: 'Alertas',
 *       order: 2,
 *       clickable: true,
 *       geometryField: 'geom',
 *       srid: 4326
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
 * @param {Array<GeoServerLayer>} props.layerDefinitions - Configurações das camadas do GeoServer com propriedades order e clickable
 * @param {string} [props.geoServerUrl=config.geoserver.url] - URL base do GeoServer
 * @param {(feature: GeoJSON.Feature | null) => void} [props.onPointClick] - Callback executado quando uma feature é clicada (busca cascata por prioridade)
 * @param {boolean} [props.enableDrawing=false] - Habilita ferramentas de desenho
 * @param {boolean} [props.readOnly=false] - Modo somente leitura (desativa interações e cliques)
 * @param {(wkt: string) => void} [props.onPolygonChange] - Callback para alterações em polígonos desenhados
 * @param {...BaseMapProps} rest - Outras propriedades passadas para o BaseMap
 *
 * @returns {JSX.Element} Componente de mapa configurado
 *
 * @since 2.0.0 Implementa sistema de busca cascata para cliques em múltiplas camadas
 */
'use client';

import 'leaflet-draw/dist/leaflet.draw.css';
import { useState } from 'react';
import { config } from '~/configs/config';
import { useMapCreation } from '~/contexts/map-creation-context';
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
  const { isCreatingPoint } = useMapCreation();
  const [isDrawing, setIsDrawing] = useState(false);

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
      {!readOnly && enableDrawing && onPolygonChange && !isCreatingPoint && (
        <DrawHandler onPolygonChange={onPolygonChange} onDrawingStateChange={setIsDrawing} />
      )}

      {/* Configura o handler de cliques quando há camada clicável */}
      {!readOnly && (onPointClick || isCreatingPoint) && !isDrawing && (
        <ClickHandler
          onPointClick={onPointClick || (() => {})}
          url={geoServerUrl}
          layerDefinitions={layerDefinitions}
        />
      )}
    </BaseMap>
  );
};

export default GeoServerMap;
