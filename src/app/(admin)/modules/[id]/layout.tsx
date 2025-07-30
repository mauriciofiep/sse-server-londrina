// app/modules/layout.tsx
'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { ModulePageProvider } from '../contexts/ModulePageContext';

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const moduleId = params.id ? parseRouteId(params.id) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!moduleId) {
    return <>{children}</>;
  }

  return <ModulePageProvider moduleId={moduleId}>{children}</ModulePageProvider>;
}
