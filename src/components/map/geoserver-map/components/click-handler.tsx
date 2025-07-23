/**
 * ClickHandler - Componente para tratamento de cliques no mapa com consulta WFS
 *
 * Este componente captura cliques no mapa Leaflet e realiza uma consulta WFS (Web Feature Service)
 * para identificar features geográficas próximas ao ponto clicado. Quando uma feature é encontrada
 * dentro da tolerância especificada, executa um callback com a feature encontrada.
 *
 * @component
 * @example
 * <MapContainer>
 *   <ClickHandler
 *     onPointClick={(feature) => console.log(feature)}
 *     typeName="namespace:layer_name"
 *     url="https://geoserver.example.com"
 *   />
 * </MapContainer>
 *
 * @param {Object} props - Propriedades do componente
 * @param {(feature: GeoJSON.Feature | null) => void} props.onPointClick - Callback executado quando uma feature é clicada
 * @param {string} props.typeName - Nome da camada WFS no formato "namespace:layer_name"
 * @param {string} props.url - URL base do servidor GeoServer
 *
 * @returns {null} O componente não renderiza elementos visíveis
 */

import { LatLng } from 'leaflet';
import { useMapEvents } from 'react-leaflet';
import { config } from '~/configs/config';

const DEFAULT_OUTPUT_FORMAT = config.geoserver.defaultOutputFormat || 'application/json';
const DEFAULT_VERSION = config.geoserver.defaultVersion || '1.3.0';
const DEFAULT_SERVICE = 'WFS';
const DEFAULT_REQUEST = 'GetFeature';
const CLICK_TOLERANCE_METERS = 12;

export const ClickHandler = ({
  onPointClick,
  typeName,
  url,
  geometryField = 'location',
  srid = 4326,
}: {
  onPointClick: (feature: GeoJSON.Feature | null) => void;
  typeName: string;
  url: string;
  geometryField?: string;
  srid?: number;
}) => {
  /**
   * Manipulador de clique no mapa
   * @async
   * @function handleMapClick
   * @param {LatLng} latlng - Objeto contendo as coordenadas do clique
   */
  const handleMapClick = async (latlng: LatLng) => {
    const { lat, lng } = latlng;

    const formData = new URLSearchParams({
      service: DEFAULT_SERVICE,
      version: DEFAULT_VERSION,
      request: DEFAULT_REQUEST,
      typeName: typeName,
      outputFormat: DEFAULT_OUTPUT_FORMAT,
      cql_filter: `DWITHIN(${geometryField}, SRID=${srid};POINT(${lng} ${lat}), ${CLICK_TOLERANCE_METERS}, meters)`,
    });

    try {
      // Executa a requisição ao servidor GeoServer
      const res = await fetch(`${url}/ows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Falha na requisição WFS: ${res.statusText} - ${errorText}`);
      }

      const json = await res.json();

      onPointClick(json.features?.[0] || null);
    } catch (error) {
      console.error('Erro ao buscar feature no clique:', error);

      onPointClick(null);
    }
  };

  useMapEvents({
    click(e) {
      handleMapClick(e.latlng);
    },
  });

  return null;
};
