// app/(admin)/parameters/platform/page.tsx (ou edit.tsx)
import { showAction } from '~/app/actions/parameters';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import Link from 'next/link';
import { ROUTES } from '~/configs/routes';
import { EditPlatformParametersForm } from '@/components/parameters/EditPlatformParametersForm';

export default async function EditParametersPage() {
  const response = await showAction();

  if (!response.success) {
    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Editar Parâmetros da Plataforma</h1>
        <p className="text-sm text-gray-600 mt-2">Não foi possível carregar os parâmetros.</p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar parâmetros</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {response.error || 'Ocorreu um erro desconhecido.'}
              </p>
              <div className="flex justify-end mt-4">
                <Link href={ROUTES.HOME}>
                  <Button variant="outline">Voltar</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const parameters = response.data!;

  return (
    <div className="flex-1 flex flex-col overflow-hidden mx-8">
      <h1 className="font-bold text-lg mt-4">Editar Parâmetros da Plataforma</h1>
      <p className="text-sm text-gray-600 mt-2">Ajuste as configurações gerais da plataforma.</p>

      <div className="flex-1 overflow-hidden mt-4">
        {/* O formulário ajusta seu layout internamente */}
        <EditPlatformParametersForm initialData={parameters[0]} />
      </div>
    </div>
  );
}
