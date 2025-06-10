'use server';

import api from '~/services/api';

import { DefaultResponse } from '~/interfaces/api';
import { City, State } from '~/interfaces/state-city';

const BASE_URL = '/states';
export async function listStatesOrCities(
  stateId?: number,
): Promise<DefaultResponse<State[] | City[]>> {
  const url = stateId ? `${BASE_URL}/${stateId}/cities` : BASE_URL;

  const result = await api<State[] | City[]>(url, {
    method: 'GET',
    rawResponse: true,
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
