import { showAction as getComponentAction } from '~/app/actions/luminaires';
import { ROUTES } from '~/configs/routes';
import { EditLuminaireForm } from '@/components/luminaires/EditLuminaireForm';
import { EditLuminairePageProps } from '~/interfaces/luminaires';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function EditComponentPage({ params }: EditLuminairePageProps) {
  const id = Number(params.id);

  const result = await getComponentAction(id);

  const luminaire = result.data!; // dados obtidos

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

  console.log(luminaire);

  return (
    <PageLayout title="Editar Luminária" description="Edite os dados da luminária.">
      <EditLuminaireForm luminaire={luminaire.data!} />
    </PageLayout>
  );
}
