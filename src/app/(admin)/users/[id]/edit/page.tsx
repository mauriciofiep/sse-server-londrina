import { getUserAction } from '~/app/actions/users';
import { getProfilesAction } from '~/app/actions/profiles';
import { deleteAllCookies } from '~/misc/cookies';
import { ROUTES } from '~/configs/routes';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { EditUserForm } from '@/components/users/EditUserForm';
import { EditUserPageProps } from '~/interfaces/users';

export default async function EditUserPage({ params }: EditUserPageProps) {
  const userId = Number(params.id);

  const profilesResult = await getProfilesAction({ per_page: 100, page: 1 });
  const userResult = await getUserAction(userId);

  // Verificação de erros de perfis
  if (!profilesResult.success) {
    if (profilesResult.statusCode === 401) {
      deleteAllCookies();
      redirect(ROUTES.LOGIN);
    }

    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Editar Usuário</h1>
        <p className="text-sm text-gray-600 mt-2">
          Não foi possível carregar os perfis para editar o usuário.
        </p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar perfis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {profilesResult.error || 'Ocorreu um erro desconhecido.'}
              </p>
              <div className="flex justify-end mt-4">
                <Link href={ROUTES.USERS}>
                  <Button variant="outline">Voltar</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Verificação de erros do usuário
  if (!userResult.success) {
    if (userResult.statusCode === 401) {
      deleteAllCookies();
      redirect(ROUTES.LOGIN);
    }

    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Editar Usuário</h1>
        <p className="text-sm text-gray-600 mt-2">Não foi possível carregar os dados do usuário.</p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar usuário</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {userResult.error || 'Ocorreu um erro desconhecido.'}
              </p>
              <div className="flex justify-end mt-4">
                <Link href={ROUTES.USERS}>
                  <Button variant="outline">Voltar</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const profiles = profilesResult.data?.data || [];
  const userData = userResult.data!; // dados do usuário obtidos

  return (
    <div className="mx-8 h-full flex flex-col">
      <h1 className="font-bold text-lg mt-4">Editar Usuário</h1>
      <p className="text-sm text-gray-600 mt-2">
        Edite os dados do usuário, altere o perfil e o status conforme necessário.
      </p>

      <div className="mt-4">
        <EditUserForm userData={userData.data!} profiles={profiles} />
      </div>
    </div>
  );
}
