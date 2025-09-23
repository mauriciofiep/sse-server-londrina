import { ApiOptions, DefaultResponse } from '~/interfaces/api';
import { buildHeaders, getErrorMessage, tryParseJSON } from '~/misc/api';

const baseURL = process.env.NEXT_PUBLIC_API_URL as string;

export default async function api<T>(
  url: string,
  options: ApiOptions = {},
): Promise<DefaultResponse<T>> {
  const headers = buildHeaders(url, options);
  if (!headers) {
    return {
      success: false,
      statusCode: 401,
      error: 'Token de autenticação não encontrado',
    };
  }

  try {
    const response = await fetch(`${baseURL}${url}`, { ...options, headers });

    // Se a opção `rawResponse` for verdadeira, retorna a resposta bruta da API
    if (options.rawResponse) {
      const rawData = await tryParseJSON<T>(response);
      return {
        success: response.ok,
        statusCode: response.status,
        data: rawData as T,
      };
    }

    const responseData = await tryParseJSON<DefaultResponse<T>>(response);

    if (response.ok) {
      return {
        success: true,
        statusCode: response.status,
        data: responseData!.data,
        meta: responseData?.meta,
        links: responseData?.links,
        message: responseData?.message,
        additional: responseData?.additional,
      };
    } else {
      return {
        success: false,
        statusCode: response.status,
        error: responseData?.message || getErrorMessage(response),
        errors: responseData?.errors,
      };
    }
  } catch (error) {
    console.error('Erro na requisição ao servidor:', error);
    return {
      success: false,
      statusCode: 500,
      error: error instanceof Error ? error.message : 'Erro interno do servidor',
    };
  }
}
