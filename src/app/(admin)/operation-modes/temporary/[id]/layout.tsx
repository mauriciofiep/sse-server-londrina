// app/modules/layout.tsx
'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { ModulePageProvider } from '../contexts/ModulePageContext';

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const moduleId = params.id ? parseInt(params.id, 10) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!moduleId) {
    return <>{children}</>;
  }

  return <ModulePageProvider moduleId={moduleId}>{children}</ModulePageProvider>;
}
