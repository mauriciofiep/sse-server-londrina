'use client';
import PageLayout from '~/components/layout/PageLayout';
import { useGatewayPage } from '../../contexts/GatewayPageContext';
import { ROUTES } from '~/configs/routes';
import { GatewayForm } from '../../components/gateway-form';
import { updateGatewaySchema } from '~/validations/gateways';

export default function EditGatewayPage() {
  const { gateway } = useGatewayPage();
  return (
    <PageLayout routeKey={ROUTES.GATEWAYS_EDIT(gateway?.id ?? 0)} title="Editar Gateway">
      <GatewayForm gateway={gateway!} schema={updateGatewaySchema} />
    </PageLayout>
  );
}
