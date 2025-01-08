// app/(admin)/components/new/page.tsx

import { NewLuminaireForm } from '@/components/luminaires/NewLuminaireForm';
import PageLayout from '~/components/layout/PageLayout';

export default async function NewLuminairePage() {
  return (
    <PageLayout title="Cadastro de Luminária" description="Preencha os dados da luminária.">
      <NewLuminaireForm />
    </PageLayout>
  );
}
