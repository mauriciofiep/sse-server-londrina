// app/(admin)/components/new/page.tsx

import { NewStandardOperationModeForm } from '~/app/(admin)/operation-modes/standard/components/NewStandardOperationModeForm';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';

export default async function NewStandardOperationModePage() {
  return (
    <PageLayout
      routeKey={ROUTES.OPERATION_MODES_STANDARD_NEW}
      title="Cadastrar Modos de Operação Padrão"
      description="Preencha os dados do mode de operação padrão."
    >
      <NewStandardOperationModeForm />
    </PageLayout>
  );
}
