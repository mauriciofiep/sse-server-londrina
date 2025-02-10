// src/components/AuthorizeRoute.tsx
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProfile } from '~/contexts/ProfileContext';
import { hasPermission } from '~/misc/permissions';
import { ROUTES } from '~/configs/routes';
import { findRouteDefinition } from '~/misc/routes';

interface AuthorizeRouteProps {
  /**
   * Aqui, `routeKey` agora é a ROTA REAL do usuário,
   * por ex "/profiles/123/edit"
   */
  routeKey: string;
  children: ReactNode;
}

export function AuthorizeRoute({ routeKey, children }: AuthorizeRouteProps) {
  const router = useRouter();
  const profile = useProfile();
  const [isCheckingPermission, setIsCheckingPermission] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return; // ainda carregando

    // 1. Tenta encontrar a definição que bate com "/profiles/123/edit"
    const routeDef = findRouteDefinition(routeKey);

    if (!routeDef) {
      setError(`Nenhuma definição encontrada para a rota: "${routeKey}"`);
      setIsCheckingPermission(false);
      return;
    }

    // 2. Verifica permissão
    const permission = routeDef.permission;
    if (permission && !hasPermission(profile, permission)) {
      router.push(ROUTES.UNAUTHORIZED);
    }

    setIsCheckingPermission(false);
  }, [profile, routeKey, router]);

  if (isCheckingPermission) {
    return <div>Verificando permissão...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>{error}</div>;
  }

  return <>{children}</>;
}
