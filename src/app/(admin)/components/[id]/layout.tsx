// app/components/layout.tsx
'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { ComponentPageProvider } from '../contexts/ComponentPageContext';

export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const componentId = params.id ? parseRouteId(params.id) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!componentId) {
    return <>{children}</>;
  }

  return <ComponentPageProvider componentId={componentId}>{children}</ComponentPageProvider>;
}
