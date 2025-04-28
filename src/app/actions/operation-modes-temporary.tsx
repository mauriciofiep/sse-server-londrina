'use server';

import { DefaultResponse } from '~/interfaces/api';
import {
  OperationModeTemporary,
  TemporaryFiltersProps,
  UpdateModeTemporaryPayload,
} from '~/interfaces/operation-mode-temporary';
import { BuildUrlParams } from '~/misc/build-url-params';
import api from '~/services/api';

export async function listTemporaryAction(
  params: TemporaryFiltersProps = {},
): Promise<DefaultResponse<OperationModeTemporary[]>> {
  const query = BuildUrlParams({ ...params });

  const result = await api<OperationModeTemporary[]>(`/operating-mode/temporary?${query}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function DeleteTemporaryAction(
  id: number,
  confirm: boolean = false,
): Promise<DefaultResponse<OperationModeTemporary>> {
  const result = await api<OperationModeTemporary>(`/operating-mode/temporary/${id}`, {
    method: 'DELETE',
    headers: {
      Accept: 'application/json',
    },
    body: JSON.stringify({ confirm }),
  });

  return result;
}

export async function showTemporaryAction(
  id: number,
): Promise<DefaultResponse<OperationModeTemporary>> {
  const result = await api<OperationModeTemporary>(`/operating-mode/temporary/${id}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return result;
}

export async function updateTemporaryAction(
  id: number,
  payload: UpdateModeTemporaryPayload,
): Promise<DefaultResponse<OperationModeTemporary>> {
  const result = await api<OperationModeTemporary>(`/operating-mode/temporary/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return result;
}

// export async function storeAction(
//   payload: CreateOperationModePayload,
// ): Promise<DefaultResponse<OperationMode>> {
//   const result = await api<OperationMode>('/operating-mode/standard/store', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       Accept: 'application/json',
//     },
//     body: JSON.stringify(payload),
//   });

//   return result;
// }

// export async function exportXLSXAction(): Promise<DefaultResponse<Blob>> {
//   try {
//     const storedToken = cookies().get('token')?.value || '';
//     const token = decodeURIComponent(storedToken);

//     const response = await fetch(
//       (process.env.NEXT_PUBLIC_API_URL as string) + '/operating-mode/standard/export',
//       {
//         method: 'GET',
//         headers: {
//           Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//           Authorization: `Bearer ${token}`,
//         },
//       },
//     );

//     if (!response.ok) {
//       return {
//         success: false,
//         error: `Erro ao exportar arquivo: ${response.statusText}`,
//         statusCode: response.status,
//       };
//     }

//     // Se deu certo, converte o Body em Blob
//     const blob = await response.blob();

//     return {
//       success: true,
//       message: 'Arquivo exportado com sucesso',
//       statusCode: response.status,
//       data: blob,
//     };
//   } catch (err) {
//     // Convertemos erro para string
//     return {
//       success: false,
//       statusCode: 500,
//       error: err instanceof Error ? err.message : String(err),
//     };
//   }
// }
