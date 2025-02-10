'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { EditComponentForm } from './EditComponentForm';
import { useComponentPage } from '../contexts/ComponentPageContext';

const EditComponentPageContent: React.FC = () => {
  const { component, types, loading, error } = useComponentPage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.COMPONENTS_EDIT(component?.id ?? 0)}
        title="Editar Componente"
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
        routeKey={ROUTES.COMPONENTS_EDIT(component?.id ?? 0)}
        title="Editar Componente"
        description="Não foi possível carregar os dados para editar o componente."
      >
        <ErrorCard
          title="Erro ao buscar dados"
          errorMessage={error || 'Erro desconhecido.'}
          backRoute={ROUTES.COMPONENTS}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      routeKey={ROUTES.COMPONENTS_EDIT(component.id)}
      title="Editar Componente"
      description="Edite os dados do componente."
    >
      <EditComponentForm types={types} component={component} />
    </PageLayout>
  );
};

export default EditComponentPageContent;
