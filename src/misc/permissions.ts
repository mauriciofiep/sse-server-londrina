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
