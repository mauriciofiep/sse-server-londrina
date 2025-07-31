'use client';
import { useParams } from 'next/navigation';
import React from 'react';

import { parseRouteId } from '~/misc/parsers';
import { OperationModeTemporaryProvider } from '../../contexts/OperationModeTemporaryContext';

export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id: number = params.id ? parseRouteId(params.id) : 0;
  if (!id) {
    return <>{children}</>;
  }

  return (
    <OperationModeTemporaryProvider operation_mode_id={id}>
      {children}
    </OperationModeTemporaryProvider>
  );
}
