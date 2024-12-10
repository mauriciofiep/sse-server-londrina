// em desenvolvimento

import { getUserAction } from '~/app/actions/users';
import { deleteAllCookies } from '~/misc/cookies';
import { ROUTES } from '~/configs/routes';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { EditUserMeForm } from '@/components/users/EditUserMeForm';
import { EditUserPageProps } from '~/interfaces/users';

export default async function EditUserPage({ params }: EditUserPageProps) {
  const userId = Number(params.id);

  const userResult = await getUserAction(userId);

  // Verificação de erros do usuário
  if (!userResult.success) {
    if (userResult.statusCode === 401) {
      deleteAllCookies();
      redirect(ROUTES.LOGIN);
    }

    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Visualizar Usuário</h1>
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

  const userData = userResult.data!; // dados do usuário obtidos

  return (
    <div className="mx-8 h-full flex flex-col">
      <h1 className="font-bold text-lg mt-4">Visualizar Usuário</h1>
      <p className="text-sm text-gray-600 mt-2">Visualize os dados do usuário abaixo.</p>

      <div className="mt-4">
        <EditUserMeForm userData={userData.data!} />
      </div>
    </div>
  );
}
