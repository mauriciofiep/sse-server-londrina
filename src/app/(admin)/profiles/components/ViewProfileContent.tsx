'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { useProfilePage } from '../contexts/ProfilePageContext';
import { EditProfileForm } from './EditProfileForm';

const ViewProfilePageContent: React.FC = () => {
  const { profile, permissions, loading, error } = useProfilePage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.PROFILES_SHOW(profile?.id ?? 0)}
        title="Visualizar Perfil"
        description="Carregando dados do perfil..."
      >
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      </PageLayout>
    );
  }

  if (error || !profile || !permissions) {
    return (
      <PageLayout
        routeKey={ROUTES.PROFILES_SHOW(profile?.id ?? 0)}
        title="Visualizar Perfil"
        description="Não foi possível carregar as permissões para visualizar o perfil."
      >
        <ErrorCard
          title="Erro ao buscar permissões"
          errorMessage={error || 'Erro desconhecido.'}
          backRoute={ROUTES.PROFILES}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      routeKey={ROUTES.PROFILES_SHOW(profile.id)}
      title="Visualizar Perfil"
      description="Visualize os dados do perfil e suas permissões de acesso."
    >
      <EditProfileForm groupedPermissions={permissions} profileData={profile} read_only />
    </PageLayout>
  );
};

export default ViewProfilePageContent;
