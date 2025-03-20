'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { TelemanagementPageProvider } from '../contexts/TelemanagementPageContext';

export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id = params.id ? parseInt(params.id, 10) : 0;

  if (!id) {
    return <>{children}</>;
  }

  return <TelemanagementPageProvider id={id}>{children}</TelemanagementPageProvider>;
}
