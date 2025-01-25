import { showAction } from '~/app/actions/modules';
import { ROUTES } from '~/configs/routes';
import { EditModuleForm } from '~/app/(admin)/modules/components/EditModuleForm';
import { EditModulePageProps } from '~/interfaces/modules';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function EditModulePage({ params }: EditModulePageProps) {
  const id = Number(params.id);

  const result = await showAction(id);

  if (!result.success) {
    return (
      <PageLayout
        title="Editar Módulo"
        description="Não foi possível carregar os dados para editar o módulo."
      >
        <ErrorCard
          title="Erro ao buscar dados"
          errorMessage={result.error}
          backRoute={ROUTES.MODULES}
        />
      </PageLayout>
    );
  }

  const management_module = result.data!; // dados obtidos

  console.log(module);

  return (
    <PageLayout title="Editar Módulo" description="Edite os dados do módulo.">
      <EditModuleForm module={management_module.data!} />
    </PageLayout>
  );
}
