// app/(admin)/components/new/page.tsx

import { NewModuleForm } from '~/app/(admin)/modules/components/NewModuleForm';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';

export default async function NewModulePage() {
  return (
    <PageLayout
      routeKey={ROUTES.MODULES_NEW}
      title="Cadastro de Módulos de Telegestão"
      description="Preencha os dados do módulo."
    >
      <NewModuleForm />
    </PageLayout>
  );
}
