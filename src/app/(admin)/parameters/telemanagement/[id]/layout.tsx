'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { TelemanagementPageProvider } from '../contexts/TelemanagementPageContext';

export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id = params.id ? parseRouteId(params.id) : 0;

  if (!id) {
    return <>{children}</>;
  }

  return <TelemanagementPageProvider id={id}>{children}</TelemanagementPageProvider>;
}
