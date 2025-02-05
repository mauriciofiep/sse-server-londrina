// src/components/AuthorizeRoute.tsx
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProfile } from '~/contexts/ProfileContext';
import { hasPermission } from '~/misc/permissions';
import { ROUTES } from '~/configs/routes';
import { findRouteDefinition } from '~/misc/routes';

interface AuthorizeRouteProps {
  routeKey: string;
  children: ReactNode;
}

export function AuthorizeRoute({ routeKey, children }: AuthorizeRouteProps) {
  const router = useRouter();
  const profile = useProfile();
  const [isCheckingPermission, setIsCheckingPermission] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (profile === null || profile === undefined) {
      router.push(ROUTES.LOGIN);
      setIsCheckingPermission(false);
      return;
    }

    const routeDef = findRouteDefinition(routeKey);

    if (!routeDef) {
      setError(`Nenhuma definição encontrada para a rota: "${routeKey}"`);
      setIsCheckingPermission(false);
      return;
    }

    // 2. Verifica permissão
    const permission = routeDef.permission;
    if (permission && !hasPermission(profile, permission)) {
      setIsAuthorized(false);
    }

    setIsCheckingPermission(false);
  }, [profile, routeKey, router]);

  if (isCheckingPermission) {
    return <div>Verificando permissão...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>{error}</div>;
  }

  if (!isAuthorized) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden mx-4">
        <div className="flex-1 overflow-hidden">
          <div className="flex flex-col items-center justify-center h-full">
            <h1 className="text-4xl font-semibold text-gray-800">Não Autorizado</h1>
            <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
