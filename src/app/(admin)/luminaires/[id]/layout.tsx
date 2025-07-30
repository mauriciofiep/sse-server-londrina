// app/luminaires/[id]/layout.tsx

'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { LuminairePageProvider } from '../contexts/LuminairePageContext';

export default function LuminairesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const luminaireId = params.id ? parseRouteId(params.id) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!luminaireId) {
    return <>{children}</>;
  }

  return <LuminairePageProvider luminaireId={luminaireId}>{children}</LuminairePageProvider>;
}
