// app/users/layout.tsx
'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { UserPageProvider } from '../contexts/UserPageContext';

export default function UsersLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const userId = params.id ? parseInt(params.id, 10) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID

  if (!userId) {
    return <>{children}</>;
  }

  return <UserPageProvider userId={userId}>{children}</UserPageProvider>;
}
