// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { checkAuthorizationForRoute } from '~/misc/permissions';
import { ROUTES } from '~/configs/routes';

export async function middleware(request: NextRequest) {
  // Redirecionar de HTTP para HTTPS em produção
  if (process.env.NODE_ENV === 'production') {
    if (request.headers.get('x-forwarded-proto') === 'http') {
      const httpsUrl = new URL(request.url);
      httpsUrl.protocol = 'https:';
      return NextResponse.redirect(httpsUrl.toString(), 308);
    }
  }

  const result = await checkAuthorizationForRoute(request);

  if (!result.authorized) {
    let hostUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    if (process.env.NODE_ENV === 'development') {
      hostUrl = 'http://localhost:3000';
    }

    if (result.reason === 'No token found' || result.reason === 'Failed to fetch user') {
      // Logout e redirecionar para login
      await fetch(`${hostUrl}/api/logout`, {
        method: 'POST',
      });
      const loginUrl = new URL(ROUTES.LOGIN, request.url);
      loginUrl.searchParams.set('redirect', request.nextUrl.href);
      return NextResponse.redirect(loginUrl);
    } else if (result.reason === 'No permission') {
      // Sem permissão, redireciona para HOME
      const homeUrl = new URL(ROUTES.HOME, request.url);

      return NextResponse.redirect(homeUrl);
    } else {
      // Outro erro, redireciona para login
      return NextResponse.redirect(ROUTES.LOGIN);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|favicon.ico|reset-password|verify-email|_next/static|_next/image|.*\\.png$).*)',
  ],
};
