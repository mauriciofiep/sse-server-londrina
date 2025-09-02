'use server';

import { DefaultResponse } from '~/interfaces/api';
import { LightingPoint } from '~/interfaces/public-lighting-point';
import api from '~/services/api';

const BASE_URL = '/public-lighting-points';

// Action criada apenas para testes, precisará ser feito alteração de acordo com o endpoint da api
export async function cloneLightingPointAction(
  id: number,
): Promise<DefaultResponse<LightingPoint>> {
  const result = await api<LightingPoint>(`${BASE_URL}/${id}/cloned`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
