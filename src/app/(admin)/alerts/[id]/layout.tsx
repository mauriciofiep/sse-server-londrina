// app/modules/layout.tsx
'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { AlertPageProvider } from '../context/AlertPageContext';

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const alertId = params.id ? parseInt(params.id, 10) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!alertId) {
    return <>{children}</>;
  }

  return <AlertPageProvider id={alertId}>{children}</AlertPageProvider>;
}
