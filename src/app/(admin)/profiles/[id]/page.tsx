import { listAction as getPermissionsAction } from '~/app/actions/permissions';
import { showAction as getProfileAction } from '~/app/actions/profiles';
import { EditProfileForm } from '@/components/profiles/EditProfileForm';
import { EditProfilePageProps } from '~/interfaces/profiles';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';
import { ROUTES } from '~/configs/routes';

export default async function ViewProfilePage({ params }: EditProfilePageProps) {
  const profileId = Number(params.id);

  const permissionsResult = await getPermissionsAction();
  const profileResult = await getProfileAction(profileId);

  if (!permissionsResult.success || !profileResult.success) {
    return (
      <PageLayout
        routeKey={ROUTES.PROFILES_EDIT(profileId)}
        title="Visualizar Perfil"
        description="Não foi possível carregar as permissões para visualizar o perfil."
      >
        <ErrorCard
          title="Erro ao buscar permissões"
          errorMessage={permissionsResult.error || profileResult.error}
          backRoute={ROUTES.PROFILES}
        />
      </PageLayout>
    );
  }

  const groupedPermissions = permissionsResult.data!;
  const profileData = profileResult.data!;

  return (
    <PageLayout
      routeKey={ROUTES.PROFILES_EDIT(profileId)}
      title="Visualizar Perfil"
      description="Aqui você pode visualizar os dados do perfil e suas permissões."
    >
      <EditProfileForm groupedPermissions={groupedPermissions} profileData={profileData} readOnly />
    </PageLayout>
  );
}
