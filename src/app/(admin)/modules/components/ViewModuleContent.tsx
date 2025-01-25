'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { EditModuleForm } from './EditModuleForm';
import { useModulePage } from '../contexts/ModulePageContext';

const ViewModulePageContent: React.FC = () => {
  const { module, loading, error } = useModulePage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.MODULES_SHOW(module?.id ?? 0)}
        title="Visualizar Módulo de Telegestão"
        description="Carregando dados do módulo..."
      >
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      </PageLayout>
    );
  }

  if (error || !module) {
    return (
      <PageLayout
        routeKey={ROUTES.MODULES_SHOW(module?.id ?? 0)}
        title="Visualizar Módulo de Telegestão"
        description="Não foi possível carregar os dados para visualizar o módulo de telegestão."
      >
        <ErrorCard
          title="Erro ao buscar daos"
          errorMessage={error || 'Erro desconhecido.'}
          backRoute={ROUTES.MODULES}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      routeKey={ROUTES.MODULES_SHOW(module.id)}
      title="Visualizar Módulo de Telegestão"
      description="Visualize os dados do módulo de telegestão."
    >
      <EditModuleForm module={module} read_only />
    </PageLayout>
  );
};

export default ViewModulePageContent;
