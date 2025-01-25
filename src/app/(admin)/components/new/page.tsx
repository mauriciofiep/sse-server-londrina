// app/(admin)/components/new/page.tsx

import { listTypes } from '~/app/actions/components';
import { ROUTES } from '~/configs/routes';
import { NewComponentForm } from '~/app/(admin)/components/components/NewComponentForm';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function NewComponentPage() {
  const result = await listTypes();

  if (!result.success) {
    return (
      <PageLayout
        routeKey={ROUTES.COMPONENTS_NEW}
        title="Cadastro de Componente"
        description="Não foi possível carregar os tipos para criar um novo componente."
      >
        <ErrorCard
          title="Erro ao buscar tipos"
          errorMessage={result.error}
          backRoute={ROUTES.COMPONENTS}
        />
      </PageLayout>
    );
  }

  const component_types = result.data?.data || [];

  return (
    <PageLayout
      routeKey={ROUTES.COMPONENTS_NEW}
      title="Cadastro de Componente"
      description="Preencha os dados do componente e selecione um tipo."
    >
      <NewComponentForm component_types={component_types} />
    </PageLayout>
  );
}
