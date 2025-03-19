'use client';

import { ROUTES } from '~/configs/routes';
import PageLayout from '~/components/layout/PageLayout';
import { TelemanagementForm } from '../components/Telemanagement-form';
import { CreateTelemanagementSchema } from '~/validations/telemanagement-parameters';

export default function NewTelemanagementPage() {
  return (
    <PageLayout
      routeKey={ROUTES.PARAMETERS_TELEMANAGEMENT_NEW}
      title="Nova Configuração Parâmetro de Telegestão"
    >
      <TelemanagementForm schema={CreateTelemanagementSchema} />
    </PageLayout>
  );
}
