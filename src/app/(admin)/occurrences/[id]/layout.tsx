'use client';

import { useParams } from 'next/navigation';
import { ReactNode } from 'react';
import { parseRouteId } from '~/misc/parsers';
import { OccurrencePageProvider } from '../contexts/OccurrencePageContext';

export default function OccurrenceLayout({ children }: { children: ReactNode }) {
  const params = useParams() as { id?: string };
  const occurrence_id = params.id ? parseRouteId(params.id) : 0;

  if (!occurrence_id) {
    return <>{children}</>;
  }

  return <OccurrencePageProvider id={occurrence_id}>{children}</OccurrencePageProvider>;
}
