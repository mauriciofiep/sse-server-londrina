import { NewProfileForm } from '@/components/profiles/NewProfileForm';
import { getPermissionsAction } from '~/app/actions/profiles';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { deleteAllCookies } from '~/misc/cookies';

export default async function NewProfilePage() {
  const result = await getPermissionsAction();

  if (!result.success) {
    if (result.statusCode === 401) {
      // limpar todos os cookies
      deleteAllCookies();
      redirect(ROUTES.LOGIN);
    }
    // Em caso de erro na busca pelas permissões, exibimos o erro
    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Novo Perfil</h1>
        <p className="text-sm text-gray-600 mt-2">
          Não foi possível carregar as permissões para criar um novo perfil.
        </p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar permissões</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {result.error || 'Ocorreu um erro desconhecido.'}
              </p>
              <div className="flex justify-end mt-4">
                <Link href={ROUTES.PROFILES}>
                  <Button variant="outline">Voltar</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Caso sucesso, renderiza o formulário normalmente
  const groupedPermissions = result.data; // resultado agrupado de permissões
  return (
    <div className="mx-8 h-full flex flex-col">
      <h1 className="font-bold text-lg mt-4">Novo Perfil</h1>
      <p className="text-sm text-gray-600 mt-2">
        Cadastre um novo perfil e defina as permissões de acesso.
      </p>

      <div className="mt-4">
        <NewProfileForm groupedPermissions={groupedPermissions!} />
      </div>
    </div>
  );
}
