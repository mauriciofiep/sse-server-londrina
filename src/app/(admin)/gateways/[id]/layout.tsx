'use client';

import { useParams } from 'next/navigation';
import React from 'react';
import { parseRouteId } from '~/misc/parsers';
import { GatewayPageProvider } from '../contexts/GatewayPageContext';

export default function GatewaysLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id = params.id ? parseRouteId(params.id) : 0;

  if (!id) {
    return <>{children}</>;
  }

  return <GatewayPageProvider id={id}>{children}</GatewayPageProvider>;
}
