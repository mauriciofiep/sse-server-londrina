'use server';

import { cookies } from 'next/headers';
import { config } from '~/configs/config';
import { DefaultResponse } from '~/interfaces/api';
import {
  CreateModulePayload,
  GetModulesParams,
  Module,
  UpdateModulePayload,
} from '~/interfaces/modules';
import api from '~/services/api';

export async function listAction(
  params: GetModulesParams = {},
): Promise<DefaultResponse<Module[]>> {
  const {
    mac = '',
    tag = '',
    address = '',
    linked = '',
    status = '',
    page = 1,
    per_page = config.pagination.perPage,
  } = params;
  const query = new URLSearchParams();
  if (mac) query.set('mac', mac);
  if (tag) query.set('tag', tag.toString());
  if (address) query.set('address', address);
  if (linked) query.set('linked', linked);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const result = await api<Module[]>(`/remote-management-module?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function storeModuleAction(
  payload: CreateModulePayload,
): Promise<DefaultResponse<Module>> {
  const result = await api<Module>('/remote-management-module/store', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function updateModuleAction(
  id: number,
  payload: UpdateModulePayload,
): Promise<DefaultResponse<Module>> {
  const result = await api<Module>(`/remote-management-module/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

export async function showModuleAction(id: number): Promise<DefaultResponse<Module>> {
  const result = await api<Module>(`/remote-management-module/${id}`, {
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

    const response = await fetch((config.api.url as string) + '/remote-management-module/export', {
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
      error: err instanceof Error ? err.message : String(err),
      statusCode: 500,
    };
  }
}
