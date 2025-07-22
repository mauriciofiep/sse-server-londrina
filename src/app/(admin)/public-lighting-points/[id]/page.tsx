'use client';
import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import LightingPointForm from '../components/lighting-point-form';

import { Card } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { LightingPointFormDataSchema } from '~/validations/public-lighting-point';
import { usePublicLightingPoint } from '../contexts/public-lighting-point-context';

export default function ViewPublicLightingPointPage() {
  const { point } = usePublicLightingPoint();

  return (
    <PageLayout
      routeKey={ROUTES.PUBLIC_LIGHTING_POINTS_SHOW(point?.id ?? 0)}
      title="Visualizar Ponto IP"
    >
      <Card className="p-4 flex flex-col h-full">
        <LightingPointForm point={point!} schema={LightingPointFormDataSchema} readOnly />
      </Card>
    </PageLayout>
  );
}
