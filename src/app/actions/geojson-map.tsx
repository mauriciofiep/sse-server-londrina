'use server';

import { DefaultResponse } from '~/interfaces/api';
import { GeoJsonCollections, GeoJsonMapFiltersProps } from '~/interfaces/geojson-map';
import { BuildUrlParams } from '~/misc/build-url-params';
import api from '~/services/api';

const BASE_ROUTE = '/maps/features';

export async function getGeoJsonDataAction(
  params: GeoJsonMapFiltersProps = { include: ['points'], page: 1, per_page: 10 },
): Promise<DefaultResponse<GeoJsonCollections>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<GeoJsonCollections>(`${BASE_ROUTE}?${query.toString()}`, {
    method: 'GET',
    rawResponse: true,
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
