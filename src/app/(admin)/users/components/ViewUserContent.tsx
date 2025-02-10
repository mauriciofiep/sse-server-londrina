'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { useUserPage } from '../contexts/UserPageContext';
import { EditUserForm } from './EditUserForm';

const ViewUserPageContent: React.FC = () => {
  const { user, profiles, loading, error } = useUserPage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.USERS_SHOW(user?.id ?? 0)}
        title="Visualizar Usuário"
        description="Carregando dados do usuário..."
      >
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      </PageLayout>
    );
  }

  if (error || !user || !profiles) {
    return (
      <PageLayout
        routeKey={ROUTES.USERS_SHOW(user?.id ?? 0)}
        title="Visualizar Usuário"
        description="Não foi possível carregar as permissões para visualizar o usuário."
      >
        <ErrorCard
          title="Erro ao buscar permissões"
          errorMessage={error || 'Erro desconhecido.'}
          backRoute={ROUTES.USERS}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      routeKey={ROUTES.USERS_SHOW(user.id)}
      title="Visualizar Usuário"
      description="Visualize os dados do usuário e suas permissões de acesso."
    >
      <EditUserForm profiles={profiles} userData={user} read_only />
    </PageLayout>
  );
};

export default ViewUserPageContent;
