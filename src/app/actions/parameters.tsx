// src/app/actions/parameters.ts
'use server';

import { ActionResult } from '~/interfaces/api';
import {
  GetPlatformParametersResponseData,
  PlatformParameters,
  UpsertPlatformParametersResponse,
} from '~/interfaces/parameters';
import api from '~/services/api';

// PUT /parameters/:id
export async function updateAction(
  payload: PlatformParameters,
): Promise<ActionResult<UpsertPlatformParametersResponse>> {
  const { ...rest } = payload;

  // Chamar a API
  const { statusCode, data, error, errors } = await api<UpsertPlatformParametersResponse>(
    `/parameters/1`,
    {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(rest),
    },
  );

  if (error) {
    return { success: false, error, statusCode, errors };
  }

  if (statusCode === 200 && data) {
    return {
      success: true,
      message: data.message || 'Atualizado com sucesso',
      statusCode,
      data,
    };
  } else {
    const errorMessage = data?.message || error || 'Falha ao atualizar parâmetros';
    return { success: false, error: errorMessage, statusCode };
  }
}

// GET /parameters/
export async function showAction(): Promise<
  ActionResult<GetPlatformParametersResponseData['data']>
> {
  const { statusCode, data, error } = await api<GetPlatformParametersResponseData>(`/parameters`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return {
      success: true,
      message: 'Parâmetros obtidos com sucesso',
      statusCode,
      data: data.data, // data será um `PlatformParameters`
    };
  } else {
    const errorMessage = data?.message || error || 'Falha ao obter os parâmetros';
    return { success: false, error: errorMessage, statusCode };
  }
}
