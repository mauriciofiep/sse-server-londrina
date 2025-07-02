import { cookies } from 'next/headers';
import { ApiOptions } from '~/interfaces/api';
import { apiPublicRoutes } from '~/configs/routes-api';

export const errorMessages: Record<number, string> = {
  200: 'Requisição bem-sucedida.',
  201: 'Recurso criado com sucesso.',
  204: 'Requisição bem-sucedida, mas sem conteúdo.',
  400: 'A requisição está inválida. Verifique os parâmetros.',
  401: 'Não autorizado. É preciso estar autenticado.',
  403: 'Proibido. Você não tem permissão para acessar este recurso.',
  404: 'Recurso não encontrado.',
  422: 'Erro de validação nos dados enviados.',
  500: 'Erro interno do servidor. Tente novamente mais tarde.',
  503: 'Serviço indisponível. Tente novamente mais tarde.',
};

export function getErrorMessage(response: Response): string {
  return errorMessages[response.status] || `Erro ${response.status}: ${response.statusText}`;
}

export async function tryParseJSON<T>(response: Response): Promise<T | null> {
  try {
    return await response.json();
  } catch (error) {
    console.error('Falha ao analisar a resposta como JSON:', error);
    return null;
  }
}

export function buildHeaders(url: string, options?: ApiOptions): HeadersInit | null {
  const storedToken = cookies().get('token')?.value;
  const token = storedToken ? decodeURIComponent(storedToken) : '';

  const baseHeaders: HeadersInit = {
    Accept: 'application/json',
    ...(options?.headers || {}),
  };

  if (options?.body instanceof FormData) {
    delete baseHeaders['Content-Type'];
  } else {
    if (!baseHeaders['Content-Type']) {
      baseHeaders['Content-Type'] = 'application/json';
    }
  }

  if (!apiPublicRoutes.includes(url) && !token) {
    return null;
  }

  if (!apiPublicRoutes.includes(url) && token) {
    baseHeaders.Authorization = `Bearer ${token}`;
  }

  return baseHeaders;
}
