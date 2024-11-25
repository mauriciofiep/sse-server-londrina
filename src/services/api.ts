// src/services/api.ts
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ApiOptions, ApiResponse } from '~/interfaces/api';

const baseURL = process.env.NEXT_PUBLIC_API_URL as string;
const publicRoutes = [
  '/login',
  '/forgot-password',
  '/password-reset',
  '/email/verification-notification',
  '/email/verify',
];

const api = async <T>(url: string, options: ApiOptions = {}): Promise<ApiResponse<T>> => {

  const token = cookies().get('token');

  const endpoint = url.split('?')[0];

  const headers: HeadersInit = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Adiciona o token apenas se a URL não estiver nas rotas públicas
  if (!publicRoutes.includes(url)) {
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else {
      console.log(
        'Token não encontrado. Para rotas protegidas, é necessário um token de autenticação.',
      );
    }
  }

  try {
    const response = await fetch(`${baseURL}${url}`, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type') || '';

    let responseData: T | null = null;

    // Tentar analisar a resposta como JSON se o Content-Type for adequado
    if (contentType.includes('application/json')) {
      try {

        responseData = await response.json();

      } catch (jsonError) {
        // Erro ao analisar JSON
        console.error('Erro ao analisar JSON:', jsonError);
        return {
          status: response.status,
          error: 'Resposta não está no formato JSON válido',
        };
      }
    } else {
      // Se a resposta não for JSON, obter o texto para possíveis mensagens de erro
      const responseText = await response.text();
      console.error('Resposta não JSON recebida:', responseText);
      return {
        status: response.status,
        error: 'Resposta não está no formato JSON esperado',
      };
    }

    if (response.status === 401) {
      // Verificar se o endpoint não é a API de login
      const isLoginApi = endpoint.includes('/login'); // Ajuste conforme sua rota de login
      if (!isLoginApi) {
        // Lançar o erro UnauthorizedError
        redirect('/login');
      }
      // Se for a API de login, continuar e retornar o erro normalmente
    }


    if (!response.ok) {
      // Verificar se a resposta contém erros de validação
      const errorData = responseData as unknown as {
        message?: string;
        errors?: Record<string, string[]>;
      };

      if (errorData && errorData.errors) {
        return {
          status: response.status,
          error: errorData.message || 'Erro na requisição',
          validationErrors: errorData.errors,
        };
      }

      return {
        status: response.status,
        error: errorData.message || `Erro ${response.status}: ${response.statusText}`,
      };
    }

    return {
      status: response.status,
      data: responseData as T,
    };
  } catch (error) {
    console.error('Erro na requisição:', error);
    return {
      status: 500,
      error: 'Erro na requisição ao servidor',
    };
  }
};

export default api;
