'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { GatewayPageProvider } from '../contexts/GatewayPageContext';

export default function GatewaysLayout({ children }: { children: React.ReactNode }) {
  const params = useParams() as { id?: string };
  const id = params.id ? parseInt(params.id, 10) : 0;

  if (!id) {
    return <>{children}</>;
  }

  return <GatewayPageProvider id={id}>{children}</GatewayPageProvider>;
}
