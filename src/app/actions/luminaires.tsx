// app/actions/luminaires.tsx

'use server';

import { ActionResult } from '~/interfaces/api';
import {
  ListLuminairesResponseData,
  GetLuminairesParams,
  CreateLuminairePayload,
  LuminaireResponse,
  UpdateLuminairePayload,
} from '~/interfaces/luminaires';
import api from '~/services/api';

export async function listAction(
  params: GetLuminairesParams = {},
): Promise<ActionResult<ListLuminairesResponseData>> {
  const { model = '', status = '', page = 1, per_page = 10 } = params;
  const query = new URLSearchParams();
  if (model) query.set('model', model);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const { statusCode, data, error } = await api<ListLuminairesResponseData>(
    `/luminaires?${query.toString()}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
  );

  if (error) {
    // Retorne o erro e o statusCode
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Busca bem-sucedida', statusCode, data: data };
  } else {
    // Captura a mensagem de erro da API
    const errorMessage = data?.message || error || 'Falha ao buscar luminárias';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function storeAction(
  payload: CreateLuminairePayload,
): Promise<ActionResult<LuminaireResponse>> {
  const { statusCode, data, error } = await api<LuminaireResponse>('/luminaires/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 201 && data) {
    return { success: true, message: 'Luminária criada com sucesso', statusCode, data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao criar luminária';
    return { success: false, error: errorMessage, statusCode };
  }
}

// Método updateAction: chama o serviço da API via PUT, enviando id e payload, e verifica a resposta para retornar sucesso (com dados e mensagem) ou erro.
export async function updateAction(
  id: number,
  payload: UpdateLuminairePayload,
): Promise<ActionResult<LuminaireResponse>> {
  const { statusCode, data, error } = await api<LuminaireResponse>(`/luminaires/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Luminária atualizada com sucesso', statusCode, data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao atualizar luminária';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function showAction(id: number): Promise<ActionResult<LuminaireResponse>> {
  const { statusCode, data, error } = await api<LuminaireResponse>(`/luminaires/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Luminária encontrada', statusCode, data: data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao buscar luminária';
    return { success: false, error: errorMessage, statusCode };
  }
}
