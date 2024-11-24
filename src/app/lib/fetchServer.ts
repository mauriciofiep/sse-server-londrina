// utils/fetchServer.ts

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const fetchServer = async (
  input: RequestInfo | URL,
  init?: RequestInit | undefined,
): Promise<Response> => {
  const token = cookies().get('token')?.value;

  if (!token) {
    redirect('/login');
  }

  const response = await fetch(input, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    // Limpar cookies e redirecionar para login
    cookies().delete('token');
    redirect('/login');
  }

  return response;
};
