'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { EditStandardOperationModeForm } from './EditStandardOperationModeForm';
import { useOperationModePage } from '../../contexts/OperationModePageContext';

const EditStandardOperationModePageContent: React.FC = () => {
  const { operation_mode, loading, error } = useOperationModePage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation_mode?.id ?? 0)}
        title="Editar Modos de Operação Padrão"
        description="Carregando dados do Modos de Operação Padrão"
      >
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      </PageLayout>
    );
  }

  if (error || !operation_mode) {
    return (
      <PageLayout
        routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation_mode?.id ?? 0)}
        title="Editar Modos de Operação Padrão"
        description="Não foi possível carregar os dados para editar o Modos de Operação Padrão."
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
      routeKey={ROUTES.OPERATION_MODES_STANDARD_SHOW(operation_mode.id)}
      title="Editar Modos de Operação Padrão"
      description="Edite os dados do Modos de Operação Padrão."
    >
      <EditStandardOperationModeForm operation_mode={operation_mode} />
    </PageLayout>
  );
};

export default EditStandardOperationModePageContent;
