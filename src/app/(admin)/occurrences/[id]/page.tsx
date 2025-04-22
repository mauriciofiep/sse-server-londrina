'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';
import { useOccurrencePage } from '../contexts/OccurrencePageContext';
import { OccurrenceForm } from '../components/occurrence-form';

export default function ViewOccurrencePage() {
  const { occurrence } = useOccurrencePage();
  return (
    <PageLayout
      routeKey={ROUTES.OCCURRENCES_SHOW(occurrence?.id ?? 0)}
      title="Visualizar Ocorrência"
    >
      <OccurrenceForm occurrence={occurrence!} />
    </PageLayout>
  );
}
