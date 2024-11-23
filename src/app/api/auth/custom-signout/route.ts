// app/api/auth/custom-signout/route.ts

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const cookieStore = cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    // Sem token, nada a fazer
    return NextResponse.json({ message: 'No token found' }, { status: 200 });
  }

  // Chamar o endpoint de logout da API
  await fetch(`${process.env.API_URL}/logout`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  // Limpar o cookie 'token'
  cookieStore.delete('token');

  // Retornar resposta
  return NextResponse.json({ message: 'Logged out' }, { status: 200 });
}
