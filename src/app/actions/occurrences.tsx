'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  OccurrenceFiltersProps,
  OccurrenceHistoryFilterProps,
  OccurrenceProps,
} from '~/interfaces/occurrences';
import { BuildUrlParams } from '~/misc/build-url-params';
import api from '~/services/api';

const BASE_URL = '/occurrences';

export async function listOccurrenceAction(
  params: OccurrenceFiltersProps = {},
): Promise<DefaultResponse<OccurrenceProps[]>> {
  const query = BuildUrlParams({ page: 1, per_page: config.pagination.perPage, ...params });

  const result = await api<OccurrenceProps[]>(`${BASE_URL}?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function showOccurrenceAction(id: number): Promise<DefaultResponse<OccurrenceProps>> {
  const result = await api<OccurrenceProps>(`${BASE_URL}/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function showOccurrenceHistoryAction(
  occurrence_id: number,
  params: OccurrenceHistoryFilterProps,
): Promise<DefaultResponse<OccurrenceProps[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<OccurrenceProps[]>(`${BASE_URL}/${occurrence_id}/history?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
