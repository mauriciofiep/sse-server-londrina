import { showAction as getComponentAction, listTypes } from '~/app/actions/components';
import { ROUTES } from '~/configs/routes';
import { EditComponentForm } from '@/components/components/EditComponentForm';
import { EditComponentPageProps } from '~/interfaces/components';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function EditComponentPage({ params }: EditComponentPageProps) {
  const componentId = Number(params.id);

  const component_typesResult = await listTypes();
  const componentResult = await getComponentAction(componentId);

  const component_types = component_typesResult.data?.data || [];
  const component = componentResult.data!; // dados do componente obtidos

  if (!component_typesResult.success || !componentResult.success) {
    return (
      <PageLayout
        title="Editar Componente"
        description="Não foi possível carregar os dados para editar o componente."
      >
        <ErrorCard
          title="Erro ao buscar dados"
          errorMessage={component_typesResult.error || componentResult.error}
          backRoute={ROUTES.COMPONENTS}
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Editar Componente"
      description="Edite os dados do componente, altere o perfil e o status conforme necessário."
    >
      <EditComponentForm component={component.data!} component_types={component_types} />
    </PageLayout>
  );
}
