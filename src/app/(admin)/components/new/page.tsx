// app/(admin)/components/new/page.tsx

import { listAction as getProfilesAction } from '~/app/actions/components';
import { ROUTES } from '~/configs/routes';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { NewComponentForm } from '@/components/components/NewComponentForm';

export default async function NewComponentPage() {
  const result = await getProfilesAction({ per_page: 100, page: 1 });

  if (!result.success) {
    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Cadastro de Componente</h1>
        <p className="text-sm text-gray-600 mt-2">
          Não foi possível carregar os tipos para criar um novo componente.
        </p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar tipos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {result.error || 'Ocorreu um erro desconhecido.'}
              </p>
              <div className="flex justify-end mt-4">
                <Link href={ROUTES.COMPONENTS}>
                  <Button variant="outline">Voltar</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const component_types = result.data?.data || [];

  return (
    <div className="mx-8 h-full flex flex-col">
      <h1 className="font-bold text-lg mt-4">Cadastro de Componente</h1>
      <p className="text-sm text-gray-600 mt-2">
        Preencha os dados do componente e selecione um perfil.
      </p>

      <div className="mt-4">
        <NewComponentForm component_types={component_types} />
      </div>
    </div>
  );
}
