'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { PublicLightingPointProvider } from '../contexts/public-lighting-point-context';

export default function PublicLightingPointLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id: number = params.id ? parseInt(params.id, 10) : 0;
  if (!id) {
    return <>{children}</>;
  }

  return <PublicLightingPointProvider id={id}>{children}</PublicLightingPointProvider>;
}
