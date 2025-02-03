// src/services/api.ts
import { ApiOptions, ApiResponse } from '~/interfaces/api';
import { buildHeaders, errorMessages, getErrorMessage, tryParseJSON } from '~/misc/api';

const baseURL = process.env.NEXT_PUBLIC_API_URL as string;

/**
 * Função principal que faz a requisição.
 */
export default async function api<T>(
  url: string,
  options: ApiOptions = {},
): Promise<ApiResponse<T>> {
  const headers = buildHeaders(url, options);

  // Se buildHeaders retornou null, significa que não temos token em rota privada
  if (headers === null) {
    return {
      statusCode: 401,
      error: 'Token de autenticação não encontrado',
    };
  }

  try {
    const response = await fetch(`${baseURL}${url}`, {
      ...options,
      headers,
    });

    // Tenta parsear a resposta como JSON
    const responseData = await tryParseJSON<T>(response);

    // Se a requisição não foi bem-sucedida (status >= 400)
    if (!response.ok) {
      const messageFromDictionary = getErrorMessage(response);

      // Caso exista JSON com formato de erro do back-end
      if (responseData && typeof responseData === 'object') {
        const errorData = responseData as {
          message?: string;
          errors?: Record<string, string[]>;
          statusCode?: number;
        };

        // Se o back-end retornar erros de validação
        if (errorData.errors) {
          return {
            statusCode: response.status,
            error: errorData.message || messageFromDictionary,
            errors: errorData.errors,
          };
        }

        return {
          statusCode: response.status,
          error: errorData.message || messageFromDictionary,
        };
      }

      // Se não houver JSON válido, retorna apenas a mensagem padrão
      return {
        statusCode: response.status,
        error: messageFromDictionary,
      };
    }

    // Se chegou aqui, resposta OK (2xx). Retorna os dados.
    return {
      statusCode: response.status,
      data: responseData as T,
    };
  } catch (error) {
    console.error('Erro na requisição ao servidor:', error);

    // convert error to string
    if (error instanceof Error) {
      error = error.message;
    }

    return {
      statusCode: 500,
      error: (error as string) || errorMessages[500] || 'Erro interno do servidor',
    };
  }
}
