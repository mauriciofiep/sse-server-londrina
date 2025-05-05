// app/(admin)/users/new/page.tsx

import { listAction as getProfilesAction } from '~/app/actions/profiles';
import { ROUTES } from '~/configs/routes';
import { NewUserForm } from '~/app/(admin)/users/components/NewUserForm';
import ErrorCard from '@/components/ErrorCard';
import PageLayout from '~/components/layout/PageLayout';

export default async function NewUserPage() {
  const result = await getProfilesAction({ per_page: 100, page: 1, status: '1' });

  if (!result.success) {
    return (
      <PageLayout
        routeKey={ROUTES.USERS_NEW}
        title="Cadastro de Usuário"
        description="Não foi possível carregar os perfis para criar um novo usuário."
      >
        <ErrorCard
          title="Erro ao buscar perfis"
          errorMessage={result.error}
          backRoute={ROUTES.USERS}
        />
      </PageLayout>
    );
  }

  const profiles = result.data || [];

  return (
    <PageLayout
      routeKey={ROUTES.USERS_NEW}
      title="Cadastro de Usuário"
      description="Preencha os dados do usuário e selecione um perfil."
    >
      <NewUserForm profiles={profiles} />
    </PageLayout>
  );
}
