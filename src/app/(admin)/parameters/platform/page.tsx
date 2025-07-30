// app/(admin)/parameters/platform/page.tsx (ou edit.tsx)
import { EditPlatformParametersForm } from '~/app/(admin)/parameters/components/EditPlatformParametersForm';
import { showAction } from '~/app/actions/parameters';
import ErrorCard from '~/components/ErrorCard';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';

export default async function EditParametersPage() {
  const response = await showAction();

  if (!response.success) {
    return (
      <PageLayout
        routeKey={ROUTES.PARAMETERS_PLATFORMA}
        title="Editar Parâmetros da Plataforma"
        description="Não foi possível carregar os dados para editar os parâmetros."
      >
        <ErrorCard
          title="Erro ao buscar dados"
          errorMessage={response.error}
          backRoute={ROUTES.HOME}
        />
      </PageLayout>
    );
  }

  const parameters = response.data!;

  return (
    <PageLayout
      routeKey={ROUTES.PARAMETERS_PLATFORMA}
      title="Editar Parâmetros da Plataforma"
      description="Ajuste as configurações gerais da plataforma."
    >
      <EditPlatformParametersForm initialData={parameters[0]} />
    </PageLayout>
  );
}
