// app/(admin)/users/edit/page.tsx

import { showAction as getUserAction } from '~/app/actions/users';
import { listAction as getProfilesAction } from '~/app/actions/profiles';
import { ROUTES } from '~/configs/routes';
import { EditUserPageProps } from '~/interfaces/users';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { EditUserForm } from '~/components/users/EditUserForm';

export default async function ViewUserPage({ params }: EditUserPageProps) {
  const userId = Number(params.id);

  const profilesResult = await getProfilesAction({ per_page: 100, page: 1 });
  const userResult = await getUserAction(userId);

  // Verificação de erros de perfis
  if (!profilesResult.success || !userResult.success) {
    return (
      <PageLayout
        title="Editar Usuário"
        description="Não foi possível carregar os dados para edição do usuário."
      >
        <ErrorCard
          title="Erro ao buscar perfis"
          errorMessage={profilesResult.error || userResult.error}
          backRoute={ROUTES.USERS}
        />
      </PageLayout>
    );
  }

  const profiles = profilesResult.data?.data || [];
  const userData = userResult.data!; // dados do usuário obtidos

  return (
    <PageLayout title="Editar Usuário" description="Edite os dados do usuário abaixo.">
      <EditUserForm userData={userData.data!} profiles={profiles} />
    </PageLayout>
  );
}
