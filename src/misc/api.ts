import { apiPublicRoutes } from '~/configs/routes-api';
import { cookies } from 'next/headers';
import { ApiOptions } from '~/interfaces/api';

// Mapeamento de códigos de erro para mensagens em português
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

/**
 * Retorna a mensagem de erro apropriada baseado no status code.
 * Se não houver uma mensagem definida no dicionário, usa-se `statusText`.
 */
export function getErrorMessage(response: Response): string {
  return errorMessages[response.status] || `Erro ${response.status}: ${response.statusText}`;
}

/**
 * Tenta fazer o parse da resposta como JSON. Se falhar, retorna null.
 */
export async function tryParseJSON<T>(response: Response): Promise<T | null> {
  try {
    return await response.json();
  } catch (error) {
    console.error('Falha ao analisar a resposta como JSON:', error);
    console.log('Resposta:', response);
    return null;
  }
}

/**
 * Constrói os headers da requisição.
 * Caso a rota não seja pública, adiciona o token (se disponível).
 */
export function buildHeaders(url: string, options?: ApiOptions): HeadersInit | null {
  const storedToken = cookies().get('token')?.value;
  const token = storedToken ? decodeURIComponent(storedToken) : '';

  const baseHeaders: HeadersInit = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options?.headers || {}),
  };

  // Se a rota não é pública e não tem token, retornamos null para sinalizar erro 401
  if (!apiPublicRoutes.includes(url) && !token) {
    return null;
  }

  // Se tem token e a rota não é pública, adiciona o Authorization
  if (!apiPublicRoutes.includes(url) && token) {
    baseHeaders.Authorization = `Bearer ${token}`;
  }

  return baseHeaders;
}
