import { showAction } from '~/app/actions/luminaires';
import { ROUTES } from '~/configs/routes';
import { EditLuminaireForm } from '~/app/(admin)/luminaires/components/EditLuminaireForm';
import { EditLuminairePageProps } from '~/interfaces/luminaires';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function EditLuminairePage({ params }: EditLuminairePageProps) {
  const id = Number(params.id);

  const result = await showAction(id);

  if (!result.success) {
    return (
      <PageLayout
        title="Editar Luminária"
        description="Não foi possível carregar os dados para editar a luminária."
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

  console.log(luminaire);

  return (
    <PageLayout title="Editar Luminária" description="Edite os dados da luminária.">
      <EditLuminaireForm luminaire={luminaire.data!} />
    </PageLayout>
  );
}
