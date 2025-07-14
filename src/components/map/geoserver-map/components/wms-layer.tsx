/**
 * WmsLayer - Componente React para renderização eficiente de camadas WMS (Web Map Service)
 *
 * Este componente fornece uma interface simplificada para exibir camadas de um servidor GeoServer
 * utilizando a biblioteca react-leaflet. É uma versão mais simples que o SmoothWmsLayer,
 * sem animações de transição, ideal para casos onde a performance é prioritária.
 *
 * @component
 * @example
 * <MapContainer>
 *   <WmsLayer
 *     layer={geoServerLayer}
 *     url="https://geoserver.example.com"
 *   />
 * </MapContainer>
 *
 * @param {Object} props - Propriedades do componente
 * @param {GeoServerLayer} props.layer - Configuração da camada GeoServer
 * @param {string} props.url - URL base do servidor GeoServer
 *
 * @returns {JSX.Element} Componente WMSTileLayer do react-leaflet configurado
 */
import React, { useMemo } from 'react';
import { WMSTileLayer } from 'react-leaflet';
import { WMSParams } from 'leaflet';
import { generateViewParamsXML } from '../utils';
import { GeoServerLayer } from '~/interfaces/geoserver-map';

export const WmsLayer = ({ layer, url }: { layer: GeoServerLayer; url: string }) => {
  /**
   * Memoriza os parâmetros WMS para evitar recálculos desnecessários
   * @type {WMSParams & { [key: string]: unknown }}
   */
  const wmsParams = useMemo(() => {
    // Parâmetros base da requisição WMS
    const params: WMSParams & { [key: string]: unknown } = {
      layers: layer.typeName,
      format: 'image/png',
      transparent: true,
      version: '1.1.0',
      styles: layer.style,
      CQL_FILTER: layer.cqlFilter ?? '',
      tiled: true,
    };

    // Adiciona viewParams como XML se especificado
    if (layer.viewParams) {
      const viewParamsXml = generateViewParamsXML(layer.viewParams);
      if (viewParamsXml) {
        params.viewParamsFormat = 'XML';
        params.viewParams = viewParamsXml;
      }
    }
    return params;
  }, [layer]); // Recalcula apenas quando a camada muda

  /**
   * Retorna o componente WMSTileLayer configurado
   *
   * Configurações do tile layer:
   * - tileSize: 512px para melhor performance com tiles grandes
   * - detectRetina: false para evitar tiles de alta resolução
   * - noWrap: true para evitar repetição do mapa
   * - updateWhenIdle: true para atualizar apenas quando a interação terminar
   */
  return (
    <WMSTileLayer
      url={`${url}/wms`}
      params={wmsParams}
      tileSize={512}
      detectRetina={false}
      noWrap={true}
      updateWhenIdle={true}
    />
  );
};
