// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { ROUTES } from '~/configs/routes';
import { ROUTE_DEFINITIONS } from './configs/routesDefinitions';

export async function middleware(request: NextRequest) {
  // Redirecionar de HTTP para HTTPS se não for localhost
  if (!request.nextUrl.host.includes('localhost')) {
    if (request.nextUrl.protocol === 'http') {
      const httpsUrl = request.nextUrl.clone();
      httpsUrl.protocol = 'https';
      return NextResponse.redirect(httpsUrl);
    }
  }

  // Verificações de token existentes
  const token = request.cookies.get('token')?.value;

  // Obter o pathname da URL solicitada
  const pathname = request.nextUrl.pathname;

  // Se não houver token e a rota for protegida, redirecionar para a página de login
  if (!token && ROUTE_DEFINITIONS[pathname]?.protected) {
    console.log('Token não encontrado. Redirecionando para a página de login...');

    // Clonar a URL de origem
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = ROUTES.LOGIN;
    loginUrl.search = ''; // Limpar parâmetros de consulta existentes
    loginUrl.searchParams.set('redirect', request.nextUrl.href);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|favicon.ico|login|forgot-password|reset-password|verify-email|_next/static|_next/image|.*\\.png$).*)',
  ],
};
