'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { EditStandardOperationModeForm } from './EditStandardOperationModeForm';
import { useOperationModePage } from '../../contexts/OperationModePageContext';

const ViewStandardOperationModePageContent: React.FC = () => {
  const { operation_mode, loading, error } = useOperationModePage();

  if (error) {
    return (
      <PageLayout
        routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation_mode?.id ?? 0)}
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
      routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation_mode?.id ?? 0)}
      title="Visualizar Módulo de Telegestão"
      description="Visualize os dados do módulo de telegestão."
      loading={loading}
    >
      <EditStandardOperationModeForm operation_mode={operation_mode!} read_only />
    </PageLayout>
  );
};

export default ViewStandardOperationModePageContent;
