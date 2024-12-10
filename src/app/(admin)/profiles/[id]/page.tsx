import { getPermissionsAction } from '~/app/actions/profiles';
import { getProfileAction } from '~/app/actions/profiles';
import { EditProfileForm } from '@/components/profiles/EditProfileForm';
import { EditProfilePageProps } from '~/interfaces/profiles';
import { ROUTES } from '~/configs/routes';
import { redirect } from 'next/navigation';
import { deleteAllCookies } from '~/misc/cookies';

export default async function ViewProfilePage({ params }: EditProfilePageProps) {
  const profileId = Number(params.id);
  const permissionsResult = await getPermissionsAction();
  const profileResult = await getProfileAction(profileId);

  if (!permissionsResult.success || !profileResult.success) {
    if (permissionsResult.statusCode === 401) {
      // limpar todos os cookies
      deleteAllCookies();
      redirect(ROUTES.LOGIN);
    }

    const errorMessage = permissionsResult.error || profileResult.error || 'Erro ao carregar dados';
    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Visualizar Perfil</h1>
        <p className="text-sm text-gray-600 mt-2">
          Não foi possível carregar as permissões ou o perfil.
        </p>
        <div className="mt-4 text-red-500">{errorMessage}</div>
      </div>
    );
  }

  const groupedPermissions = permissionsResult.data!;
  const profileData = profileResult.data!;

  return (
    <div className="mx-8 h-full flex flex-col">
      <h1 className="font-bold text-lg mt-4">Visualizar Perfil</h1>
      <p className="text-sm text-gray-600 mt-2">
        Aqui você pode visualizar os dados do perfil e suas permissões.
      </p>

      <div className="mt-4">
        <EditProfileForm
          groupedPermissions={groupedPermissions}
          profileData={profileData}
          readOnly
        />
      </div>
    </div>
  );
}
