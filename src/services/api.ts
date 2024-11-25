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

  const headers: HeadersInit = {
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

    const data = await response.json();

    // Verifica se o token está expirado ou inválido
    if (response.status === 401) {
      redirect('/login');
      return { status: response.status, error: 'Não autorizado', data };
    }

    if (response.ok) {
      return { status: response.status, data };
    } else {
      const error = data.message || 'Ocorreu um erro';
      return { status: response.status, error, data };
    }
  } catch (error) {
    console.error('Erro na requisição:', error);
    return { status: 500, error: 'Erro interno do servidor' };
  }
};

export default api;
