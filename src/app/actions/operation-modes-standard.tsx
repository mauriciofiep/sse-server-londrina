'use server';

import { cookies } from 'next/headers';
import { ActionResult } from '~/interfaces/api';
import {
  ListOperationModesResponseData,
  GetStandardOperationModesParams,
  CreateOperationModePayload,
  OperationModeResponse,
  UpdateOperationModePayload,
} from '~/interfaces/operation-modes';
import api from '~/services/api';

export async function listAction(
  params: GetStandardOperationModesParams = {},
): Promise<ActionResult<ListOperationModesResponseData>> {
  const { description = '', status = '', page = 1, per_page = 10 } = params;
  const query = new URLSearchParams();
  if (description) query.set('description', description);
  if (status) query.set('status', status);
  query.set('page', page.toString());
  query.set('per_page', per_page.toString());

  const { statusCode, data, error } = await api<ListOperationModesResponseData>(
    `/operating-mode/standard?${query.toString()}`,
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
    const errorMessage = data?.message || error || 'Falha ao buscar modo de operação padrãos';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function storeAction(
  payload: CreateOperationModePayload,
): Promise<ActionResult<OperationModeResponse>> {
  const { statusCode, data, error } = await api<OperationModeResponse>(
    '/operating-mode/standard/store',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    },
  );

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 201 && data) {
    return {
      success: true,
      message: 'Modo de Operação Padrão criado com sucesso',
      statusCode,
      data,
    };
  } else {
    const errorMessage = data?.message || error || 'Falha ao criar modo de operação padrão';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function updateAction(
  id: number,
  payload: UpdateOperationModePayload,
): Promise<ActionResult<OperationModeResponse>> {
  const { statusCode, data, error } = await api<OperationModeResponse>(
    `/operating-mode/standard/${id}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    },
  );

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return {
      success: true,
      message: 'Modo de Operação Padrão atualizado com sucesso',
      statusCode,
      data,
    };
  } else {
    const errorMessage = data?.message || error || 'Falha ao atualizar modo de operação padrão';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function showAction(id: number): Promise<ActionResult<OperationModeResponse>> {
  const { statusCode, data, error } = await api<OperationModeResponse>(
    `/operating-mode/standard/${id}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
  );

  if (error) {
    return { success: false, error, statusCode };
  }

  if (statusCode === 200 && data) {
    return { success: true, message: 'Modo de Operação Padrão encontrado', statusCode, data: data };
  } else {
    const errorMessage = data?.message || error || 'Falha ao buscar modo de operação padrão';
    return { success: false, error: errorMessage, statusCode };
  }
}

export async function exportXLSXAction(): Promise<ActionResult<Blob>> {
  try {
    const storedToken = cookies().get('token')?.value || '';
    const token = decodeURIComponent(storedToken);

    const response = await fetch(
      (process.env.NEXT_PUBLIC_API_URL as string) + '/operating-mode/standard/export',
      {
        method: 'GET',
        headers: {
          Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          Authorization: `Bearer ${token}`,
        },
      },
    );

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
    };
  }
}
