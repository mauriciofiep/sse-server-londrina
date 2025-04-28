// app/(admin)/components/new/page.tsx

import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';
import { NewGatewayForm } from '../components/NewGatewayForm';

export default async function NewGatewayPage() {
  return (
    <PageLayout routeKey={ROUTES.GATEWAYS_NEW} title="Cadastro de Gateway">
      <NewGatewayForm />
    </PageLayout>
  );
}
