'use server';

import { cookies } from 'next/headers';
import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  CreateOperationModePayload,
  GetStandardOperationModesParams,
  OperationMode,
  UpdateOperationModePayload,
} from '~/interfaces/operation-modes';
import api from '~/services/api';

export async function listAction(
  params: GetStandardOperationModesParams = {},
): Promise<DefaultResponse<OperationMode[]>> {
  const { description = '', status = '', page = 1, per_page = config.pagination.perPage } = params;
  const query = new URLSearchParams();
  if (description) query.set('description', description);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<OperationMode[]>(`/operating-mode/standard?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function storeAction(
  payload: CreateOperationModePayload,
): Promise<DefaultResponse<OperationMode>> {
  const result = await api<OperationMode>('/operating-mode/standard/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function updateAction(
  id: number,
  payload: UpdateOperationModePayload,
): Promise<DefaultResponse<OperationMode>> {
  const result = await api<OperationMode>(`/operating-mode/standard/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function showAction(id: number): Promise<DefaultResponse<OperationMode>> {
  const result = await api<OperationMode>(`/operating-mode/standard/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function exportXLSXAction(): Promise<DefaultResponse<Blob>> {
  try {
    const storedToken = cookies().get('token')?.value || '';
    const token = decodeURIComponent(storedToken);

    const response = await fetch((config.api.url as string) + '/operating-mode/standard/export', {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Erro ao exportar arquivo: ${response.statusText}`,
        statusCode: response.status,
      };
    }

    // Se deu certo, converte o Body em Blob
    const blob = await response.blob();

    return {
      success: true,
      message: 'Arquivo exportado com sucesso',
      statusCode: response.status,
      data: blob,
    };
  } catch (err) {
    // Convertemos erro para string
    return {
      success: false,
      statusCode: 500,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
