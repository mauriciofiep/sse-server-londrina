// app/(admin)/users/new/page.tsx

import { getProfilesAction } from '~/app/actions/profiles';
import { deleteAllCookies } from '~/misc/cookies';
import { ROUTES } from '~/configs/routes';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { NewUserForm } from '@/components/users/NewUserForm';

export default async function NewUserPage() {
  const result = await getProfilesAction({ per_page: 100, page: 1 });

  if (!result.success) {
    if (result.statusCode === 401) {
      deleteAllCookies();
      redirect(ROUTES.LOGIN);
    }

    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Cadastro de Usuário</h1>
        <p className="text-sm text-gray-600 mt-2">
          Não foi possível carregar os perfis para criar um novo usuário.
        </p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar perfis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {result.error || 'Ocorreu um erro desconhecido.'}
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

  const profiles = result.data?.data || [];

  return (
    <div className="mx-8 h-full flex flex-col">
      <h1 className="font-bold text-lg mt-4">Cadastro de Usuário</h1>
      <p className="text-sm text-gray-600 mt-2">
        Preencha os dados do usuário e selecione um perfil.
      </p>

      <div className="mt-4">
        <NewUserForm profiles={profiles} />
      </div>
    </div>
  );
}
