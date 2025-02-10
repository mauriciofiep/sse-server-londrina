// src/utils/permissions.ts
import { Profile } from '~/interfaces/profiles';
import { ROUTE_DEFINITIONS } from '~/configs/routesDefinitions';

export function hasPermission(profile: Profile, perm: string) {
  return profile.permissions.some((p) => p.name === perm);
}

export function getPermissionForCurrentRoute(pathname: string): string | undefined {
  // Tentar encontrar uma rota que bata com pathname
  for (const routeKey in ROUTE_DEFINITIONS) {
    const routeDef = ROUTE_DEFINITIONS[routeKey];
    const { path } = routeDef;

    // Caso não tenha parâmetro dinâmico, match exato
    if (!path.includes(':')) {
      if (path === pathname) {
        return routeDef.permission;
      }
    } else {
      // Rota dinâmica: substituir :id por um regex que case com qualquer segmento
      const regexPath = path.replace(/:id/g, '[^/]+');

      // criar um regex para testar o pathname completo
      const regex = new RegExp(`^${regexPath}$`);
      if (regex.test(pathname)) {
        return routeDef.permission;
      }
    }
  }

  // Se não encontrar nada, retorna undefined
  return undefined;
}

/*
export async function checkAuthorizationForRoute(request: NextRequest): Promise<AuthCheckResult> {
  const pathname = request.nextUrl.pathname;
  const permissionNeeded = getPermissionForCurrentRoute(pathname);

  // Se a rota não exige permissão, consideramos autorizada por padrão.
  if (!permissionNeeded) {
    return { authorized: true };
  }

  const profile = ?????;

  if (!hasPermission(profile, permissionNeeded)) {
    return { authorized: false, permissionNeeded, reason: 'No permission' };
  }

  return { authorized: true, permissionNeeded };
}
*/
