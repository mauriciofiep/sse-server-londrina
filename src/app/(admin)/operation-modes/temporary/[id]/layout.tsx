'use client';
import React from 'react';
import { useParams } from 'next/navigation';

import { OperationModeTemporaryProvider } from '../../contexts/OperationModeTemporaryContext';

export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id: number = params.id ? parseInt(params.id, 10) : 0;
  if (!id) {
    return <>{children}</>;
  }

  return (
    <OperationModeTemporaryProvider operation_mode_id={id}>
      {children}
    </OperationModeTemporaryProvider>
  );
}
