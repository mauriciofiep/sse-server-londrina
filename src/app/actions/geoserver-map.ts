import { config } from '~/configs/config';
import { GeoServerFeature, GeoServerResponse } from '~/interfaces/geoserver-map';
import { GroupListPoint } from '~/interfaces/group';

const GEO_SERVER_OWS_URL = `${config.geoserver.url}/ows`;
const DEFAULT_TYPE_NAME = config.geoserver.layers.groupPoints;
const DEFAULT_OUTPUT_FORMAT = config.geoserver.defaultOutputFormat || 'application/json';
const DEFAULT_VERSION = config.geoserver.defaultVersion || '1.3.0';
const DEFAULT_SERVICE = 'WFS';
const DEFAULT_REQUEST = 'GetFeature';

/**
 * Busca todas as features (pontos) que intersectam uma geometria WKT.
 * Esta função é o nosso canal de comunicação para obter DADOS do GeoServer.
 * @param wkt A geometria em formato Well-Known Text (ex: 'POLYGON((...))').
 * @returns Uma promessa que resolve para um array de pontos.
 */
export async function fetchPointsInPolygon(wkt: string): Promise<GroupListPoint[]> {
  if (!wkt) return [];

  const formData = new URLSearchParams({
    service: DEFAULT_SERVICE,
    version: DEFAULT_VERSION,
    request: DEFAULT_REQUEST,
    typeName: DEFAULT_TYPE_NAME,
    outputFormat: DEFAULT_OUTPUT_FORMAT,
    cql_filter: `INTERSECTS(location, SRID=4326;${wkt})`,
  });

  try {
    const res = await fetch(GEO_SERVER_OWS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Falha na busca de pontos por polígono: ${res.statusText}`);
    }

    const json: GeoServerResponse = await res.json();

    return json.features.map((feature: GeoServerFeature) => ({
      id: feature.properties.id,
      tag: feature.properties.tag,
    }));
  } catch (error) {
    console.error('Erro em fetchPointsInPolygon:', error);
    return [];
  }
}
