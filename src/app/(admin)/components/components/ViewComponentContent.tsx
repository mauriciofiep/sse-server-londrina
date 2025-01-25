'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { useComponentPage } from '../contexts/ComponentPageContext';
import { EditComponentForm } from './EditComponentForm';

const ViewComponentPageContent: React.FC = () => {
  const { component, types, loading, error } = useComponentPage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.COMPONENTS_SHOW(component?.id ?? 0)}
        title="Visualizar Componente"
        description="Carregando dados do componente..."
      >
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      </PageLayout>
    );
  }

  if (error || !component || !types) {
    return (
      <PageLayout
        routeKey={ROUTES.COMPONENTS_SHOW(component?.id ?? 0)}
        title="Visualizar Componente"
        description="Não foi possível carregar os dados para visualizar o componente."
      >
        <ErrorCard
          title="Erro ao buscar permissões"
          errorMessage={error || 'Erro desconhecido.'}
          backRoute={ROUTES.COMPONENTS}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      routeKey={ROUTES.COMPONENTS_SHOW(component.id)}
      title="Visualizar Componente"
      description="Visualize os dados do componente."
    >
      <EditComponentForm types={types} component={component} read_only />
    </PageLayout>
  );
};

export default ViewComponentPageContent;
