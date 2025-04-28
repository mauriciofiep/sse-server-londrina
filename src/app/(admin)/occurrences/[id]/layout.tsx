'use client';

import React, { ReactNode } from 'react';
import { useParams } from 'next/navigation';
import { OccurrencePageProvider } from '../contexts/OccurrencePageContext';

export default function OccurrenceLayout({ children }: { children: ReactNode }) {
  const params = useParams() as { id?: string };
  const occurrence_id = params.id ? parseInt(params.id, 10) : 0;

  if (!occurrence_id) {
    return <>{children}</>;
  }

  return <OccurrencePageProvider id={occurrence_id}>{children}</OccurrencePageProvider>;
}
