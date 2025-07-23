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
 *
 * @param wkt A geometria em formato Well-Known Text (ex: 'POLYGON((...))').
 * @param layer Nome da layer no GeoServer (ex: 'cml_londrina:vw_public_lighting_points')
 * @param geometryField Nome do campo de geometria na layer (default: 'location')
 * @param srid Sistema de coordenadas da layer (default: 4326)
 * @param cqlFilter Filtros CQL adicionais da layer
 * @returns Uma promessa que resolve para um array de pontos.
 */
export async function fetchPointsInPolygon<
  P = { [key: string]: unknown },
  G extends GeoJSONTypes.Geometry = GeoJSONTypes.Point,
>({
  wkt,
  layer,
  geometryField = 'location',
  srid = 4326,
  cqlFilter,
}: {
  wkt: string;
  layer: string;
  geometryField?: string;
  srid?: number;
  cqlFilter?: string;
}): Promise<GeoJSONTypes.Feature<G, P>[]> {
  if (!wkt) return [];

  const filters = [`INTERSECTS(${geometryField}, SRID=${srid};${wkt})`, cqlFilter].filter(Boolean);
  const combinedCQLFilter = filters.join(' AND ');

  const formData = new URLSearchParams({
    service: DEFAULT_SERVICE,
    version: DEFAULT_VERSION,
    request: DEFAULT_REQUEST,
    typeName: layer,
    outputFormat: DEFAULT_OUTPUT_FORMAT,
    cql_filter: combinedCQLFilter,
    // cql_filter: `INTERSECTS(${geometryField}, SRID=${srid};${wkt})`,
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

    return json.features;
  } catch (error) {
    console.error('Erro em fetchPointsInPolygon:', error);
    return [];
  }
}
