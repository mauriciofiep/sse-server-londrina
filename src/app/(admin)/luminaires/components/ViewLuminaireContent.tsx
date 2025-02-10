// app/(admin)/luminaries/components/ViewLuminaireContent.tsx

'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';
import { LoadingSpinner } from '@/components/ui';
import { useLuminairePage } from '../contexts/LuminairePageContext';
import { EditLuminaireForm } from './EditLuminaireForm';

const ViewLuminairePageContent: React.FC = () => {
  const { luminaire, loading, error } = useLuminairePage();

  if (loading) {
    return (
      <PageLayout
        routeKey={ROUTES.LUMINAIRES_SHOW(luminaire?.id ?? 0)}
        title="Visualizar Luminária"
        description="Carregando dados da luminária..."
      >
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      </PageLayout>
    );
  }

  if (error || !luminaire) {
    return (
      <PageLayout
        routeKey={ROUTES.LUMINAIRES_SHOW(luminaire?.id ?? 0)}
        title="Visualizar Luminária"
        description="Não foi possível carregar os dados para visualizar a luminária."
      >
        <ErrorCard
          title="Erro ao buscar dados."
          errorMessage={error || 'Erro desconhecido.'}
          backRoute={ROUTES.LUMINAIRES}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      routeKey={ROUTES.LUMINAIRES_SHOW(luminaire.id)}
      title="Visualizar Luminária"
      description="Visualize os dados da luminária."
    >
      <EditLuminaireForm luminaire={luminaire} read_only />
    </PageLayout>
  );
};

export default ViewLuminairePageContent;
