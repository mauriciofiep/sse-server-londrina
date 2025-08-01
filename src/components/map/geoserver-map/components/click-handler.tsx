/**
 * ClickHandler - Componente para tratamento de cliques no mapa com busca cascata WFS
 *
 * Este componente implementa um sistema de busca cascata que consulta múltiplas camadas WFS
 * (Web Feature Service) por ordem de prioridade. Ao capturar um clique no mapa Leaflet,
 * busca sequencialmente em cada camada clicável ordenada por prioridade decrescente,
 * retornando a primeira feature encontrada da camada de maior prioridade.
 *
 * O sistema de busca funciona da seguinte forma:
 * 1. Ordena camadas clicáveis por prioridade (order) decrescente
 * 2. Para cada camada, executa consulta WFS no ponto clicado
 * 3. Retorna imediatamente a primeira feature encontrada
 * 4. Se nenhuma camada retornar dados, executa callback com null
 *
 * @component
 * @example
 * <MapContainer>
 *   <ClickHandler
 *     onPointClick={(feature) => console.log(feature)}
 *     url="https://geoserver.example.com"
 *     layerDefinitions={[
 *       {
 *         key: 'alerts',
 *         typeName: 'cml_londrina:vw_alert_points',
 *         name: 'Alertas',
 *         order: 2,
 *         clickable: true,
 *         geometryField: 'geom',
 *         srid: 4326
 *       },
 *       {
 *         key: 'points',
 *         typeName: 'cml_londrina:vw_public_lighting_points',
 *         name: 'Pontos IP',
 *         order: 1,
 *         clickable: true,
 *         geometryField: 'geom',
 *         srid: 4326
 *       }
 *     ]}
 *   />
 * </MapContainer>
 *
 * @param {Object} props - Propriedades do componente
 * @param {(feature: GeoJSON.Feature | null) => void} props.onPointClick - Callback executado quando uma feature é encontrada ou quando nenhuma é encontrada
 * @param {string} props.url - URL base do servidor GeoServer
 * @param {Array<GeoServerLayer>} props.layerDefinitions - Array de definições de camadas, onde apenas as marcadas como clickable serão consultadas
 *
 * @returns {null} O componente não renderiza elementos visíveis
 *
 * @since 2.0.0 Implementa sistema de busca cascata para múltiplas camadas
 */

import { LatLng } from 'leaflet';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { useMapEvents } from 'react-leaflet';
import { SelectPointCoordinates } from '~/app/(admin)/public-lighting-points/helpers/point-coordinates-storage';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { MapMode, useMapCreation } from '~/contexts/map-creation-context';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { GeoServerLayer } from '~/interfaces/geoserver-map';

const DEFAULT_OUTPUT_FORMAT = config.geoserver.defaultOutputFormat || 'application/json';
const DEFAULT_VERSION = config.geoserver.defaultVersion || '1.3.0';
const DEFAULT_SERVICE = 'WFS';
const DEFAULT_REQUEST = 'GetFeature';
const CLICK_TOLERANCE_METERS = 12;

interface ClickHandlerProps {
  onPointClick: (feature: GeoJSON.Feature | null) => void;
  url: string;
  layerDefinitions: GeoServerLayer[];
}

export const ClickHandler = ({ onPointClick, url, layerDefinitions }: ClickHandlerProps) => {
  const { mode, cancelPointCreation } = useMapCreation();
  const router = useRouter();
  const { showError, showSuccess } = useMessageDialog();

  const clickableLayers = useMemo(
    () =>
      layerDefinitions
        .filter((layer) => layer.clickable)
        .sort((a, b) => (b.order || 1) - (a.order || 1)),
    [layerDefinitions],
  );

  /**
   * Manipulador de clique no mapa
   * @async
   * @function handleMapClick
   * @param {LatLng} latlng - Objeto contendo as coordenadas do clique
   */
  const handleMapClick = useCallback(
    async (latlng: LatLng) => {
      const { lat, lng } = latlng;

      // 🎯 NOVO: Verificar se está em modo de criação
      if (mode === MapMode.CREATING_POINT) {
        try {
          // Armazenar coordenadas no localStorage
          SelectPointCoordinates.set(lat, lng);

          // Feedback para o usuário
          showSuccess('Localização Definida', [
            `Coordenadas: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            'Redirecionando para formulário de criação...',
          ]);

          // Cancelar modo de criação
          cancelPointCreation();

          // Redirecionar para página de criação após pequeno delay
          setTimeout(() => {
            router.push(ROUTES.PUBLIC_LIGHTING_POINTS_NEW);
          }, 1500);

          return; // Sair sem executar busca de features
        } catch (error) {
          console.error('Erro ao armazenar coordenadas:', error);
          cancelPointCreation();
          return;
        }
      }

      // Buscar sequencialmente até encontrar dados
      for (const layer of clickableLayers) {
        try {
          const formData = new URLSearchParams({
            service: DEFAULT_SERVICE,
            version: DEFAULT_VERSION,
            request: DEFAULT_REQUEST,
            typeName: layer.typeName,
            outputFormat: DEFAULT_OUTPUT_FORMAT,
            cql_filter: `DWITHIN(${layer.geometryField || 'location'}, SRID=${layer.srid || 4326};POINT(${lng} ${lat}), ${CLICK_TOLERANCE_METERS}, meters)`,
          });

          const res = await fetch(`${url}/ows`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData,
          });

          const json = await res.json();

          if (json.features && json.features.length > 0) {
            return onPointClick(json.features[0]);
          }
        } catch (error) {
          console.error(`❌ Erro ao consultar camada ${layer.name}:`, error);

          let errorMessage = 'Erro desconhecido ao consultar camada';

          if (error instanceof TypeError && error.message.includes('fetch')) {
            errorMessage = 'Erro de conexão com o servidor de mapas';
          } else if (error instanceof SyntaxError) {
            errorMessage = 'Resposta inválida do servidor de mapas';
          } else if (error instanceof Error) {
            errorMessage = error.message;
          }

          showError('Erro no Mapa', [`Falha ao consultar a camada "${layer.name}".`, errorMessage]);
        }
      }
      onPointClick(null);
    },
    [clickableLayers, onPointClick, showError, url, mode, cancelPointCreation, router, showSuccess],
  );

  useMapEvents({
    click(e) {
      handleMapClick(e.latlng);
    },
  });

  return null;
};
