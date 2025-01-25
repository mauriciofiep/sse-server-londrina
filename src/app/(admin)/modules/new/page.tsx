// app/(admin)/components/new/page.tsx

import { NewModuleForm } from '~/app/(admin)/modules/components/NewModuleForm';
import PageLayout from '~/components/layout/PageLayout';

export default async function NewModulePage() {
  return (
    <PageLayout
      title="Cadastro de Módulos de Telegestão"
      description="Preencha os dados do módulo."
    >
      <NewModuleForm />
    </PageLayout>
  );
}
