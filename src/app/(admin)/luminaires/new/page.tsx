// app/(admin)/components/new/page.tsx

import { NewLuminaireForm } from '~/app/(admin)/luminaires/components/NewLuminaireForm';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';

export default async function NewLuminairePage() {
  return (
    <PageLayout
      routeKey={ROUTES.LUMINAIRES_NEW}
      title="Cadastro de Luminária"
      description="Preencha os dados da luminária."
    >
      <NewLuminaireForm />
    </PageLayout>
  );
}
