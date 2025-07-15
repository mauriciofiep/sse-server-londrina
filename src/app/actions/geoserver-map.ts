import * as GeoJSONTypes from 'geojson';

import { config } from '~/configs/config';
import { GeoServerResponse } from '~/interfaces/geoserver-map';

const GEO_SERVER_OWS_URL = `${config.geoserver.url}/ows`;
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
export async function fetchPointsInPolygon<
  P = { [key: string]: unknown },
  G extends GeoJSONTypes.Geometry = GeoJSONTypes.Point,
>({ wkt, layer }: { wkt: string; layer: string }): Promise<P[]> {
  if (!wkt) return [];

  const formData = new URLSearchParams({
    service: DEFAULT_SERVICE,
    version: DEFAULT_VERSION,
    request: DEFAULT_REQUEST,
    typeName: layer,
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

    const json: GeoServerResponse<G, P> = await res.json();

    return json.features.map((feature) => feature.properties);
  } catch (error) {
    console.error('Erro em fetchPointsInPolygon:', error);
    return [];
  }
}
