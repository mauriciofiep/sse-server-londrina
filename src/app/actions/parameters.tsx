// src/app/actions/parameters.ts
'use server';

import { DefaultResponse } from '~/interfaces/api';
import { PlatformParameters } from '~/interfaces/parameters';
import api from '~/services/api';

export async function updateAction(
  payload: PlatformParameters,
): Promise<DefaultResponse<PlatformParameters>> {
  const result = await api<PlatformParameters>(`/parameters/1`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function showAction(): Promise<DefaultResponse<PlatformParameters[]>> {
  const result = await api<PlatformParameters[]>(`/parameters`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
