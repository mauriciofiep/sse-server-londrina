// app/profiles/layout.tsx
'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { ProfilePageProvider } from '../contexts/ProfilePageContext';

export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const profileId = params.id ? parseRouteId(params.id) : 0;

  // Se for zero, pode significar que estamos em alguma rota que não tem ID
  if (!profileId) {
    return <>{children}</>;
  }

  return <ProfilePageProvider profileId={profileId}>{children}</ProfilePageProvider>;
}
