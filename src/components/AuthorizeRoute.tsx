// src/components/AuthorizeRoute.tsx
'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProfile } from '~/contexts/ProfileContext';
import { hasPermission } from '~/misc/permissions';
import { ROUTE_DEFINITIONS } from '~/configs/routesDefinitions';
import { ROUTES } from '~/configs/routes';

interface AuthorizeRouteProps {
  routeKey: string; // ex: ROUTES.PROFILES
  children: ReactNode; // conteúdo a ser renderizado se tiver permissão
}

export function AuthorizeRoute({ routeKey, children }: AuthorizeRouteProps) {
  const router = useRouter();
  const profile = useProfile();
  const [isCheckingPermission, setIsCheckingPermission] = useState(true);

  // Caso queira exibir algum erro em tela, podemos guardar em um estado
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return; // ainda carregando profile do contexto

    const routeDef = ROUTE_DEFINITIONS[routeKey];

    // 1. Verifica se existe a definição para esse routeKey
    if (!routeDef) {
      setError(`Permissão não encontrada para a rota: "${routeKey}"`);
      setIsCheckingPermission(false);
      return;
    }

    // 2. Se existe a routeDef, pega a permissão
    const permission = routeDef.permission;

    // 3. Se a rota tiver uma permissão e o usuário não tiver, redireciona
    if (permission && !hasPermission(profile, permission)) {
      router.push(ROUTES.UNAUTHORIZED);
    }

    // Se chegou até aqui, então tudo ok
    setIsCheckingPermission(false);
  }, [profile, routeKey, router]);

  // Enquanto checamos a permissão, mostra algo no lugar
  if (isCheckingPermission) {
    return <div>Verificando permissão...</div>;
  }

  // Se houve erro de routeKey inexistente, podemos exibir
  if (error) {
    // Você pode exibir uma mensagem na tela, redirecionar ou
    // exibir um componente mais elegante de erro. Fica a seu critério.
    return <div style={{ color: 'red' }}>{error}</div>;
  }

  // Se passou na checagem, renderiza a página normal
  return <>{children}</>;
}
