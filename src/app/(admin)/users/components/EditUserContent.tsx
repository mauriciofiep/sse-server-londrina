'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { EditUserForm } from './EditUserForm';
import { useUserPage } from '../contexts/UserPageContext';

const EditUserPageContent: React.FC = () => {
  const { user, profiles, loading, error } = useUserPage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.USERS_EDIT(user?.id ?? 0)}
        title="Editar Usuário"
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
        routeKey={ROUTES.USERS_EDIT(user?.id ?? 0)}
        title="Editar Usuário"
        description="Não foi possível carregar as permissões para editar o usuário."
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
      routeKey={ROUTES.USERS_EDIT(user.id)}
      title="Editar Usuário"
      description="Edite os dados do usuário e suas permissões de acesso."
    >
      <EditUserForm profiles={profiles} userData={user} />
    </PageLayout>
  );
};

export default EditUserPageContent;
