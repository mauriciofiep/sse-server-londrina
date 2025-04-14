// app/luminaires/[id]/layout.tsx

'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { LuminairePageProvider } from '../contexts/LuminairePageContext';

export default function LuminairesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const luminaireId = params.id ? parseInt(params.id, 10) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!luminaireId) {
    return <>{children}</>;
  }

  return <LuminairePageProvider luminaireId={luminaireId}>{children}</LuminairePageProvider>;
}
