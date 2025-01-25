import { showAction } from '~/app/actions/luminaires';
import { ROUTES } from '~/configs/routes';
import { EditLuminaireForm } from '~/app/(admin)/luminaires/components/EditLuminaireForm';
import { EditLuminairePageProps } from '~/interfaces/luminaires';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function ViewLuminairePage({ params }: EditLuminairePageProps) {
  const id = Number(params.id);

  const result = await showAction(id);

  if (!result.success) {
    return (
      <PageLayout
        title="Visualizar Luminária"
        description="Não foi possível carregar os dados para visualizar a luminária."
      >
        <ErrorCard
          title="Erro ao buscar dados"
          errorMessage={result.error}
          backRoute={ROUTES.LUMINAIRES}
        />
      </PageLayout>
    );
  }

  const luminaire = result.data!; // dados obtidos

  return (
    <PageLayout title="Visualizar Luminária" description="Visualize os dados da luminária.">
      <EditLuminaireForm luminaire={luminaire.data!} read_only />
    </PageLayout>
  );
}
