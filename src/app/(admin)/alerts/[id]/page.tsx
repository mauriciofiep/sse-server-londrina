'use client';
import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';
import { useAlertPage } from '../context/AlertPageContext';
import { AlertForm } from '../components/alert-form';

export default function ViewAlertPage() {
  const { alert } = useAlertPage();
  return (
    <PageLayout routeKey={ROUTES.ALERTS_SHOW(1)} title="Detalhes do alerta">
      <AlertForm alert={alert!} />
    </PageLayout>
  );
}
