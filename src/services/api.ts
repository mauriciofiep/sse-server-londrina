import { parseCookies } from 'nookies';
import { redirect } from 'next/navigation';

const baseURL = process.env.NEXT_PUBLIC_API_URL as string;
const publicRoutes = ['/login'];

interface ApiOptions extends RequestInit {
  headers?: Record<string, string>;
  method?: string;
  body?: BodyInit | null;
}

const api = async <T>(url: string, options: ApiOptions = {}): Promise<T> => {
  const cookies = parseCookies();
  const token = cookies.access_token;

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

    // Verifique se o token está expirado ou inválido
    if (response.status === 401) {
      throw new Error('Token expirado ou inválido. Redirecionando para o login.');
    }

    // Retorna a resposta em formato JSON, se a requisição for bem-sucedida
    return response.ok ? await response.json() : Promise.reject(response);
  } catch (error) {
    if ((error as Error).message.includes('Token expirado')) {
      redirect('/login');
    }
    console.error('Erro na requisição:', error);
    throw error;
  }
};

export default api;
