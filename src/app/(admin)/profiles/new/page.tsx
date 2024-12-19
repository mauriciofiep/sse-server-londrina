import { NewProfileForm } from '@/components/profiles/NewProfileForm';
import { listAction as getPermissionsAction } from '~/app/actions/permissions';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import Link from 'next/link';
import { ROUTES } from '~/configs/routes';

export default async function NewProfilePage() {
  const response = await getPermissionsAction();

  if (!response.success) {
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
                {response.error || 'Ocorreu um erro desconhecido.'}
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
  const groupedPermissions = response.data; // resultado agrupado de permissões
  return (
    <div className="flex-1 flex flex-col overflow-hidden mx-8">
      <h1 className="font-bold text-lg mt-4">Novo Perfil</h1>
      <p className="text-sm text-gray-600 mt-2">
        Cadastre um novo perfil e defina as permissões de acesso.
      </p>

      <div className="flex-1 overflow-hidden mt-4">
        {/* O formulário ajusta seu layout internamente */}
        <NewProfileForm groupedPermissions={groupedPermissions!} />
      </div>
    </div>
  );
}
