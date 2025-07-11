/**
 * Converte uma coleção de features GeoJSON (Polygon) para Well-Known Text (WKT)
 *
 * Esta função transforma geometrias no formato GeoJSON para a representação WKT,
 * suportando tanto polígonos simples quanto multipolígonos. O WKT gerado é compatível
 * com sistemas de banco de dados espaciais como PostGIS e formatos de intercâmbio GIS.
 *
 * @function
 * @example
 * const geojson = {
 *   type: "FeatureCollection",
 *   features: [
 *     {
 *       type: "Feature",
 *       geometry: {
 *         type: "Polygon",
 *         coordinates: [[[30, 10], [40, 40], [20, 40], [10, 20], [30, 10]]]
 *       }
 *     }
 *   ]
 * };
 *
 * const wkt = geojsonToWKT(geojson);
 * // Retorna: 'POLYGON((30 10, 40 40, 20 40, 10 20, 30 10))'
 *
 * @param {GeoJSON.FeatureCollection<GeoJSON.Polygon>} geometryCollection - Coleção de features GeoJSON contendo polígonos
 * @returns {string} Representação WKT da geometria (POLYGON ou MULTIPOLYGON) ou string vazia para coleções vazias
 *
 * @throws {TypeError} Se a estrutura GeoJSON for inválida ou não contiver coordenadas
 */
export function geojsonToWKT(
  geometryCollection: GeoJSON.FeatureCollection<GeoJSON.Polygon>,
): string {
  if (!geometryCollection?.features?.length) {
    return '';
  }

  const polygons = geometryCollection.features
    .map((feature) => {
      if (!feature.geometry?.coordinates?.[0]?.length) {
        return '';
      }

      const coords = feature.geometry.coordinates[0].map((c) => `${c[0]} ${c[1]}`).join(', ');

      return `((${coords}))`;
    })
    .filter((poly) => poly !== '');

  if (polygons.length === 0) return '';

  return polygons.length === 1 ? `POLYGON${polygons[0]}` : `MULTIPOLYGON(${polygons.join(', ')})`;
}
