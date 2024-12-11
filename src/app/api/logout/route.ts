// app/api/logout/route.ts
import { NextResponse } from 'next/server';

export async function POST() {
  // Crie uma resposta
  const res = NextResponse.json({ message: 'Logged out' });

  // Expire cookies colocando data no passado
  // Coloque aqui todos os cookies que você quer remover
  res.cookies.delete('access_token');
  res.cookies.set('sidebar:activeButton', 'Home', { expires: new Date(0), path: '/' });
  res.cookies.set('sidebar:state', 'true', { expires: new Date(0), path: '/' });

  return res;
}
