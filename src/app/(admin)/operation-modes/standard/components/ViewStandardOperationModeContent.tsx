'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { EditStandardOperationModeForm } from './EditStandardOperationModeForm';
import { useStandardOperationModePage } from '../../contexts/OperationModePageContext';

const ViewStandardOperationModePageContent: React.FC = () => {
  const { operation-mode, loading, error } = useStandardOperationModePage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation-mode?.id ?? 0)}
        title="Visualizar Módulo de Telegestão"
        description="Carregando dados do módulo..."
      >
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      </PageLayout>
    );
  }

  if (error || !operation-mode) {
    return (
      <PageLayout
        routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation-mode?.id ?? 0)}
        title="Visualizar Módulo de Telegestão"
        description="Não foi possível carregar os dados para visualizar o módulo de telegestão."
      >
        <ErrorCard
          title="Erro ao buscar daos"
          errorMessage={error || 'Erro desconhecido.'}
          backRoute={ROUTES.OPERATION_MODES_STANDARD}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation-mode.id)}
      title="Visualizar Módulo de Telegestão"
      description="Visualize os dados do módulo de telegestão."
    >
      <EditStandardOperationModeForm operation-mode={operation-mode} read_only />
    </PageLayout>
  );
};

export default ViewStandardOperationModePageContent;
