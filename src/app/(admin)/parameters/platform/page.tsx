// app/(admin)/parameters/platform/page.tsx (ou edit.tsx)
import { showAction } from '~/app/actions/parameters';
import { ROUTES } from '~/configs/routes';
import { EditPlatformParametersForm } from '@/components/parameters/EditPlatformParametersForm';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function EditParametersPage() {
  const response = await showAction();

  const parameters = response.data!;

  if (!response.success) {
    return (
      <PageLayout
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

  return (
    <PageLayout
      title="Editar Parâmetros da Plataforma"
      description="Ajuste as configurações gerais da plataforma."
    >
      <EditPlatformParametersForm initialData={parameters[0]} />
    </PageLayout>
  );
}
