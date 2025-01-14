'use server';

import { ActionResult } from '~/interfaces/api';
import {
  ListModulesResponseData,
  GetModulesParams,
  CreateModulePayload,
  ModuleResponse,
  UpdateModulePayload,
} from '~/interfaces/modules';
import api from '~/services/api';

export async function listAction(
  params: GetModulesParams = {},
): Promise<ActionResult<ListModulesResponseData>> {
  const {
    mac = '',
    tag = '',
    address = '',
    linked = '',
    status = '',
    page = 1,
    per_page = 10,
  } = params;
  const query = new URLSearchParams();
  if (mac) query.set('mac', mac);
  if (tag) query.set('tag', tag.toString());
  if (address) query.set('address', address);
  if (linked) query.set('linked', linked);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const { statusCode, data, error } = await api<ListModulesResponseData>(
    `/remote-management-module?${query.toString()}`,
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
  payload: CreateModulePayload,
): Promise<ActionResult<ModuleResponse>> {
  const { statusCode, data, error } = await api<ModuleResponse>('/remote-management-module/store', {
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

export async function updateAction(
  id: number,
  payload: UpdateModulePayload,
): Promise<ActionResult<ModuleResponse>> {
  const { statusCode, data, error } = await api<ModuleResponse>(`/remote-management-module/${id}`, {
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

export async function showAction(id: number): Promise<ActionResult<ModuleResponse>> {
  const { statusCode, data, error } = await api<ModuleResponse>(`/remote-management-module/${id}`, {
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

// this api return a file
export async function exportXLSXAction(): Promise<ActionResult<Blob>> {
  const { data, error } = await api<Blob>('/remote-management-module/export', {
    method: 'GET',
    headers: {
      Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  });

  if (error) {
    return { success: false, error };
  }

  return { success: true, data: data as Blob };
}
