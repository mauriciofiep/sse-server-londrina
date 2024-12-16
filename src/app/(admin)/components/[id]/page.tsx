import { showAction as getComponentAction } from '~/app/actions/components';
import { listAction as getProfilesAction } from '~/app/actions/components';
import { ROUTES } from '~/configs/routes';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { EditComponentForm } from '@/components/components/EditComponentForm';
import { EditComponentPageProps } from '~/interfaces/components';

export default async function EditComponentPage({ params }: EditComponentPageProps) {
  const componentId = Number(params.id);

  const component_typesResult = await getProfilesAction({ per_page: 100, page: 1 });
  const componentResult = await getComponentAction(componentId);

  // Verificação de erros de tipo
  if (!component_typesResult.success) {
    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Visualizar Componente</h1>
        <p className="text-sm text-gray-600 mt-2">
          Não foi possível carregar os tipo para visualizar o componente.
        </p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {component_typesResult.error || 'Ocorreu um erro desconhecido.'}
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

  // Verificação de erros do componente
  if (!componentResult.success) {
    return (
      <div className="mx-8 h-full flex flex-col">
        <h1 className="font-bold text-lg mt-4">Visualizar Componente</h1>
        <p className="text-sm text-gray-600 mt-2">Não foi possível carregar os dados do componente.</p>

        <div className="mt-4">
          <Card className="p-4">
            <CardHeader>
              <CardTitle className="text-red-600">Erro ao buscar componente</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-500">
                {componentResult.error || 'Ocorreu um erro desconhecido.'}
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

  const component_types = component_typesResult.data?.data || [];
  const component = componentResult.data!; // dados do componente obtidos

  return (
    <div className="mx-8 h-full flex flex-col">
      <h1 className="font-bold text-lg mt-4">Visualizar Componente</h1>
      <p className="text-sm text-gray-600 mt-2">
        Edite os dados do componente, altere o perfil e o status conforme necessário.
      </p>

      <div className="mt-4">
        <EditComponentForm component={component.data!} component_types={component_types} read_only />
      </div>
    </div>
  );
}
