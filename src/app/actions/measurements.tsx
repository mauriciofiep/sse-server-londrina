'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import { MeasurementsFiltersProps, MeasurementsProps } from '~/interfaces/reports';

import { BuildUrlParams } from '~/misc/build-url-params';
import api from '~/services/api';

const BASE_URL = '/measurement-oscillations';

export async function listMeasurements(
  params: MeasurementsFiltersProps = {},
): Promise<DefaultResponse<MeasurementsProps[]>> {
  const query = BuildUrlParams({ page: 1, per_page: config.pagination.perPage, ...params });

  const result = await api<MeasurementsProps[]>(`${BASE_URL}?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
