// app/operation-modes/layout.tsx
'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { OperationModePageProvider } from '../../contexts/OperationModePageContext';

export default function StandardOperationModesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const operationModeId = params.id ? parseRouteId(params.id) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!operationModeId) {
    return <>{children}</>;
  }

  return (
    <OperationModePageProvider operationModeId={operationModeId}>
      {children}
    </OperationModePageProvider>
  );
}
