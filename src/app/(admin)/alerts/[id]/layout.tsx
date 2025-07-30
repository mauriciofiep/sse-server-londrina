'use client';
import React from 'react';
import { useParams } from 'next/navigation';
import { AlertPageProvider } from '../context/AlertPageContext';
import { parseRouteId } from '~/misc/parsers';

export default function AlertsLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const alertId = params.id ? parseRouteId(params.id) : 0;

  if (!alertId) {
    return <>{children}</>;
  }

  return <AlertPageProvider id={alertId}>{children}</AlertPageProvider>;
}
