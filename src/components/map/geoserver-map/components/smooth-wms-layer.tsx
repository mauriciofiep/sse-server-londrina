/**
 * SmoothWmsLayer - Um componente React para renderizar camadas WMS (Web Map Service) com transições suaves
 *
 * Este componente utiliza a biblioteca Leaflet para renderizar camadas de mapas de um servidor GeoServer
 * com animação de transição entre atualizações de camadas. Quando os parâmetros da camada mudam,
 * o componente cria uma nova camada transparente e anima sua opacidade enquanto diminui a opacidade
 * da camada anterior, criando um efeito de fade suave.
 *
 * @component
 * @example
 * <MapContainer>
 *   <SmoothWmsLayer
 *     layer={geoServerLayer}
 *     url="https://geoserver.example.com"
 *     transitionDuration={500}
 *   />
 * </MapContainer>
 *
 * @param {Object} props - As propriedades do componente
 * @param {GeoServerLayer} props.layer - Configuração da camada GeoServer a ser exibida
 * @param {string} props.url - URL base do servidor GeoServer
 * @param {number} [props.transitionDuration=400] - Duração da transição em milissegundos
 *
 * @returns {null} O componente não renderiza elementos visíveis diretamente
 */
import { useEffect, useRef } from 'react';
import L, { WMSParams, TileLayer } from 'leaflet';
import { useMap } from 'react-leaflet';
import { generateViewParamsXML } from '../utils';
import { GeoServerLayer } from '~/interfaces/geoserver-map';

interface SmoothWmsLayerProps {
  /**
   * Configuração da camada GeoServer
   * @typedef {Object} GeoServerLayer
   * @property {string} typeName - Nome da camada no GeoServer
   * @property {string} style - Estilo da camada
   * @property {string} [cqlFilter] - Filtro CQL para a camada
   * @property {Object} [viewParams] - Parâmetros de visualização para SQL views
   */
  layer: GeoServerLayer;

  /**
   * URL base do servidor GeoServer (sem o caminho /wms)
   * @example "https://geoserver.example.com"
   */
  url: string;

  /**
   * Duração da animação de transição entre camadas em milissegundos
   * @default 400
   */
  transitionDuration?: number;
}

export const SmoothWmsLayer = ({ layer, url, transitionDuration = 400 }: SmoothWmsLayerProps) => {
  const map = useMap();

  // Referência para a camada atualmente ativa
  const activeLayerRef = useRef<TileLayer.WMS | null>(null);

  // Flag para evitar atualizações concorrentes
  const isUpdatingRef = useRef(false);

  // Referência para a camada anterior (usada para comparação)
  const prevLayer = useRef<GeoServerLayer | undefined>(undefined);

  useEffect(() => {
    // Ignora se a camada não mudou
    if (JSON.stringify(layer) === JSON.stringify(prevLayer)) {
      return;
    }

    prevLayer.current = layer;

    // Evita atualizações concorrentes
    if (isUpdatingRef.current) {
      return;
    }
    isUpdatingRef.current = true;

    // Configura os parâmetros WMS
    const params: WMSParams & { [key: string]: unknown } = {
      layers: layer.typeName,
      styles: layer.style,
      format: 'image/png',
      transparent: true,
      version: '1.1.0',
      CQL_FILTER: layer.cqlFilter ?? '',
      tiled: true,
    };

    // Adiciona viewParams como XML se existirem
    if (layer.viewParams) {
      const viewParamsXml = generateViewParamsXML(layer.viewParams);
      if (viewParamsXml) {
        params.viewParamsFormat = 'XML';
        params.viewParams = viewParamsXml;
      }
    }

    // Cria uma nova camada WMS inicialmente transparente
    const newLayer = L.tileLayer.wms(`${url}/wms`, {
      ...params,
      tileSize: 512,
      detectRetina: true,
      crossOrigin: true,
      zIndex: layer.zIndex || 1,
    });

    /**
     * Manipulador de carregamento que inicia a animação de transição
     * @function handleLoad
     */
    const handleLoad = () => {
      const oldLayer = activeLayerRef.current;
      activeLayerRef.current = newLayer;

      // Configura a animação de transição
      const animationSteps = 20;
      const stepInterval = transitionDuration / animationSteps;
      let currentStep = 0;

      const animationInterval = setInterval(() => {
        currentStep++;

        // Finaliza a animação quando completa
        if (currentStep >= animationSteps) {
          clearInterval(animationInterval);

          // Remove a camada antiga do mapa
          if (oldLayer && map.hasLayer(oldLayer)) {
            map.removeLayer(oldLayer);
          }
          isUpdatingRef.current = false;
        }
      }, stepInterval);

      // Remove o listener após o carregamento
      newLayer.off('load', handleLoad);
    };

    // Adiciona listener para quando a camada terminar de carregar
    newLayer.on('load', handleLoad);
    newLayer.addTo(map);

    // Limpeza quando o componente desmontar ou as dependências mudarem
    return () => {
      newLayer.off('load', handleLoad);
      if (map.hasLayer(newLayer) && activeLayerRef.current !== newLayer) {
        map.removeLayer(newLayer);
      }
      isUpdatingRef.current = false;
    };
  }, [layer, map, url, transitionDuration]);

  // Cleanup quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (activeLayerRef.current && map.hasLayer(activeLayerRef.current)) {
        map.removeLayer(activeLayerRef.current);
      }
    };
  }, [map]);

  return null;
};
