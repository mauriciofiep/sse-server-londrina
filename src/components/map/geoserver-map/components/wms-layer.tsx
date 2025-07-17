/**
 * WmsLayer - Componente WMS padrão para camadas GeoServer com transições suaves
 *
 * Este componente implementa transições suaves usando WMSTileLayer do react-leaflet,
 * mantendo compatibilidade total com LayersControl e evitando problemas de renderização.
 *
 * @component
 * @example
 * // Uso simples
 * <WmsLayer
 *   layer={geoServerLayer}
 *   url="https://geoserver.example.com"
 *   transitionDuration={300}
 * />
 *
 * // Uso com LayersControl
 * <LayersControl.Overlay name="Layer Name">
 *   <LayerGroup>
 *     <WmsLayer
 *       layer={geoServerLayer}
 *       url="https://geoserver.example.com"
 *       transitionDuration={300}
 *     />
 *   </LayerGroup>
 * </LayersControl.Overlay>
 */
import { useEffect, useRef, useState } from 'react';
import { WMSTileLayer } from 'react-leaflet';
import { WMSParams } from 'leaflet';
import { generateViewParamsXML } from '../utils';
import { GeoServerLayer } from '~/interfaces/geoserver-map';

interface WmsLayerProps {
  /**
   * Configuração da camada GeoServer
   */
  layer: GeoServerLayer;

  /**
   * URL base do servidor GeoServer (sem o caminho /wms)
   */
  url: string;

  /**
   * Duração da animação de transição entre camadas em milissegundos
   * @default 300
   */
  transitionDuration?: number;
}

export const WmsLayer = ({ layer, url, transitionDuration = 300 }: WmsLayerProps) => {
  const [layerKey, setLayerKey] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const prevLayerRef = useRef<GeoServerLayer | undefined>(undefined);
  const transitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Detecta mudanças na layer e aplica transição
  useEffect(() => {
    if (JSON.stringify(layer) !== JSON.stringify(prevLayerRef.current)) {
      prevLayerRef.current = layer;

      // Limpa timeout anterior se existir
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }

      // Inicia transição com fade-out
      setOpacity(1);

      // Após um delay, força re-render da layer e fade-in
      transitionTimeoutRef.current = setTimeout(() => {
        setLayerKey((prev) => prev + 1);
        setOpacity(1);
      }, transitionDuration / 4);
    }

    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [layer, transitionDuration]);

  // Configura os parâmetros WMS
  const wmsParams: WMSParams & { [key: string]: unknown } = {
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
      wmsParams.viewParamsFormat = 'XML';
      wmsParams.viewParams = viewParamsXml;
    }
  }

  return (
    <WMSTileLayer
      key={layerKey}
      url={`${url}/wms`}
      params={wmsParams}
      tileSize={512}
      detectRetina={false}
      noWrap={true}
      updateWhenIdle={true}
      opacity={opacity}
      eventHandlers={{
        // Suaviza a transição quando a layer carrega
        load: () => {
          // Garantir que a opacidade seja 1 após o carregamento
          setOpacity(1);
        },
        // Aplica transição CSS para suavizar mudanças
        add: (e) => {
          const container = e.target.getContainer();
          if (container) {
            container.style.transition = `opacity ${transitionDuration}ms ease-in-out`;
          }
        },
      }}
    />
  );
};
