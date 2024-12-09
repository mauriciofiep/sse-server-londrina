// middleware.ts

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ROUTES } from '~/configs/routes';

export function middleware(request: NextRequest) {
  // Rotas protegidas
  const protectedRoutes = [
    ROUTES.HOME,
    ROUTES.PROFILES,
    ROUTES.USERS,
    // Adicione outras rotas protegidas se necessário
  ];

  // Redirecionar de HTTP para HTTPS em produção
  if (process.env.NODE_ENV === 'production') {
    if (request.headers.get('x-forwarded-proto') === 'http') {
      const httpsUrl = new URL(request.url);
      httpsUrl.protocol = 'https:';
      return NextResponse.redirect(httpsUrl.toString(), 308);
    }
  }

  // Verificações de token existentes
  const token = request.cookies.get('token')?.value;

  // Obter o pathname da URL solicitada
  const pathname = request.nextUrl.pathname;

  // Se não houver token e a rota for protegida, redirecionar para a página de login
  if (!token && protectedRoutes.includes(pathname)) {
    console.log('Token não encontrado. Redirecionando para a página de login...');

    // Clonar a URL de origem
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = ROUTES.LOGIN;
    loginUrl.search = ''; // Limpar parâmetros de consulta existentes
    loginUrl.searchParams.set('redirect', request.nextUrl.href);

    return NextResponse.redirect(loginUrl);
  }

  // Prosseguir com a requisição normalmente
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|favicon.ico|reset-password|verify-email|_next/static|_next/image|.*\\.png$).*)',
  ],
};
