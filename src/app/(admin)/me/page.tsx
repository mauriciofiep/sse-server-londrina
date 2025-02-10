// em desenvolvimento

import { showAction } from '~/app/actions/user-me';
import { ROUTES } from '~/configs/routes';
import { Card } from '@/components/ui';
import { EditUserMeForm } from '~/app/(admin)/me/components/EditUserMeForm';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function EditUserPage() {
  const response = await showAction();

  if (!response.success) {
    return (
      <PageLayout
        routeKey={ROUTES.USERS_ME}
        title="Editar Meu Usuário"
        description="Não foi possível carregar os dados para editar."
      >
        <ErrorCard
          title="Erro ao buscar dados"
          errorMessage={response.error}
          backRoute={ROUTES.HOME}
        />
      </PageLayout>
    );
  }

  const userData = response.data!; // dados do usuário obtidos

  return (
    <PageLayout
      routeKey={ROUTES.USERS_ME}
      title="Editar Meu Usuário"
      description="Atualize os seus dados abaixo."
    >
      <Card className="p-4 flex flex-col h-full">
        <EditUserMeForm userData={userData.data!} />
      </Card>
    </PageLayout>
  );
}
