// app/actions/luminaires.tsx

'use server';

import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  CreateLuminairePayload,
  GetLuminairesParams,
  Luminaire,
  UpdateLuminairePayload,
} from '~/interfaces/luminaires';
import api from '~/services/api';

export async function listAction(
  params: GetLuminairesParams = {},
): Promise<DefaultResponse<Luminaire[]>> {
  const { model = '', status = '', page = 1, per_page = config.pagination.perPage } = params;
  const query = new URLSearchParams();
  if (model) query.set('model', model);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<Luminaire[]>(`/luminaires?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function storeAction(
  payload: CreateLuminairePayload,
): Promise<DefaultResponse<Luminaire>> {
  const result = await api<Luminaire>('/luminaires/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

// Método updateAction: chama o serviço da API via PUT, enviando id e payload, e verifica a resposta para retornar sucesso (com dados e mensagem) ou erro.
export async function updateAction(
  id: number,
  payload: UpdateLuminairePayload,
): Promise<DefaultResponse<Luminaire>> {
  const result = await api<Luminaire>(`/luminaires/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function showAction(id: number): Promise<DefaultResponse<Luminaire>> {
  const result = await api<Luminaire>(`/luminaires/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}
