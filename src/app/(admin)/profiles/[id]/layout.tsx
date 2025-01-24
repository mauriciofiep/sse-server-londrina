// app/profiles/layout.tsx
'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { ProfilePageProvider } from '../contexts/ProfilePageContext';

export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const profileId = params.id ? parseInt(params.id, 10) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  // Você pode tratar esse caso ou simplesmente não montar o Provider
  if (!profileId) {
    return <>{children}</>;
  }

  return <ProfilePageProvider profileId={profileId}>{children}</ProfilePageProvider>;
}
