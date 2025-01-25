// app/(admin)/components/new/page.tsx

import { NewLuminaireForm } from '~/app/(admin)/luminaires/components/NewLuminaireForm';
import PageLayout from '~/components/layout/PageLayout';

export default async function NewLuminairePage() {
  return (
    <PageLayout title="Cadastro de Luminária" description="Preencha os dados da luminária.">
      <NewLuminaireForm />
    </PageLayout>
  );
}
