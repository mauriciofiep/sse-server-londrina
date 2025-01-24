import { NewProfileForm } from '@/components/profiles/NewProfileForm';
import { listAction as getPermissionsAction } from '~/app/actions/permissions';
import { ROUTES } from '~/configs/routes';
import PageLayout from '~/components/layout/PageLayout';
import ErrorCard from '~/components/ErrorCard';

export default async function NewProfilePage() {
  const response = await getPermissionsAction();

  if (!response.success) {
    return (
      <PageLayout
        routeKey={ROUTES.PROFILES_NEW}
        title="Cadastro de Perfis"
        description="Não foi possível carregar as permissões para criar um novo perfil."
      >
        <ErrorCard
          title="Erro ao buscar permissões"
          errorMessage={response.error}
          backRoute={ROUTES.PROFILES}
        />
      </PageLayout>
    );
  }

  // Caso sucesso, renderiza o formulário normalmente
  const groupedPermissions = response.data; // resultado agrupado de permissões

  return (
    <PageLayout
      routeKey={ROUTES.PROFILES_NEW}
      title="Cadastro de Perfil"
      description="Cadastre um novo perfil e defina as permissões de acesso.."
    >
      <NewProfileForm groupedPermissions={groupedPermissions!} />
    </PageLayout>
  );
}
