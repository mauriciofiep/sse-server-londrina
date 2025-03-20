'use client';
import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';
import { useTelemanagementPage } from '../contexts/TelemanagementPageContext';
import { TelemanagementForm } from '../components/Telemanagement-form';
import { UpdateTelemanagementSchema } from '~/validations/telemanagement-parameters';

export default function ViewProfilePage() {
  const { telemanagement } = useTelemanagementPage();
  return (
    <PageLayout
      routeKey={ROUTES.PARAMETERS_TELEMANAGEMENT_SHOW(telemanagement?.id ?? 0)}
      title="Visualizar Configuração Parâmetro de Telegestão"
    >
      <TelemanagementForm
        telemanagement={telemanagement!}
        schema={UpdateTelemanagementSchema}
        readOnly
      />
    </PageLayout>
  );
}
