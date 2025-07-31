// app/users/layout.tsx
'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { UserPageProvider } from '../contexts/UserPageContext';

export default function UsersLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const userId = params.id ? parseRouteId(params.id) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID

  if (!userId) {
    return <>{children}</>;
  }

  return <UserPageProvider userId={userId}>{children}</UserPageProvider>;
}
