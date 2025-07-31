'use client';
import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { PublicLightingPointProvider } from '../contexts/public-lighting-point-context';

export default function PublicLightingPointLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id: number = params.id ? parseRouteId(params.id) : 0;
  if (!id) {
    return <>{children}</>;
  }

  return <PublicLightingPointProvider id={id}>{children}</PublicLightingPointProvider>;
}
