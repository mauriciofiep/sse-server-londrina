'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { useGatewayPage } from '../contexts/GatewayPageContext';
import { GatewayForm } from '../components/gateway-form';
import { updateGatewaySchema } from '~/validations/gateways';

export default function ViewGatewayPage() {
  const { gateway } = useGatewayPage();
  return (
    <PageLayout routeKey={ROUTES.GATEWAYS_SHOW(gateway?.id ?? 0)} title="Visualizar Gateway">
      <GatewayForm gateway={gateway!} schema={updateGatewaySchema} readOnly />
    </PageLayout>
  );
}
