// src/utils/permissions.ts
import { Profile } from '~/interfaces/profiles';
import { ROUTE_DEFINITIONS } from '~/configs/routesDefinitions';
import { NextRequest } from 'next/server';
import { User } from '~/interfaces/users';
import { showAction } from '~/app/actions/user-me';
import { showAction as showProfileAction } from '~/app/actions/profiles';

interface AuthCheckResult {
  authorized: boolean;
  permissionNeeded?: string;
  user?: User;
  reason?: string;
}

export function hasPermission(profile: Profile, perm: string) {
  console.log('Checking permission', perm, 'for profile', profile);

  if (!profile) return false;

  console.log('Profile name:', profile.name);

  if (profile.name === 'Admin') return true;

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

export async function checkAuthorizationForRoute(request: NextRequest): Promise<AuthCheckResult> {
  const pathname = request.nextUrl.pathname;
  const permissionNeeded = getPermissionForCurrentRoute(pathname);

  // Se a rota não exige permissão, consideramos autorizada por padrão.
  if (!permissionNeeded) {
    return { authorized: true };
  }

  const token = request.cookies.get('token')?.value;
  if (!token) {
    console.error('No token found');
    return { authorized: false, permissionNeeded, reason: 'No token found' };
  }

  // Obter usuário
  const responseUser = await showAction();
  if (!responseUser.success) {
    if (responseUser.statusCode === 401) {
      return { authorized: false, permissionNeeded, reason: 'Failed to fetch user' };
    }
    return { authorized: false, permissionNeeded, reason: 'Failed to fetch user' };
  }

  const user = responseUser.data!.data!;

  // Obter perfil
  const responseProfile = await showProfileAction(user.profile_id);
  if (!responseProfile.success) {
    return { authorized: false, permissionNeeded, reason: 'Failed to fetch profile' };
  }

  const profile = responseProfile.data!;
  if (!hasPermission(profile, permissionNeeded)) {
    return { authorized: false, permissionNeeded, reason: 'No permission' };
  }

  return { authorized: true, permissionNeeded };
}
