'use client';
import React from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { Card } from '~/components/ui';
import { ROUTES } from '~/configs/routes';

import { LightingPointFormDataSchema } from '~/validations/public-lighting-point';
import LightingPointForm from '../components/lighting-point-form';

export default function NewPublicLightingPointPage() {
  return (
    <PageLayout routeKey={ROUTES.PUBLIC_LIGHTING_POINTS_NEW} title="Cadastrar Ponto IP">
      <Card className="p-4 flex flex-col h-full">
        <LightingPointForm schema={LightingPointFormDataSchema} isCreateForm />
      </Card>
    </PageLayout>
  );
}
