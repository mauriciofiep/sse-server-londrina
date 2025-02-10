// components/profiles/EditComponentPageClient.tsx
import React from 'react';
import ViewComponentPageClient from '../components/ViewComponentContent';

export default function ViewComponentPage() {
  // Page-level (server) code, se precisar. Normalmente basta retornar o client component.
  return <ViewComponentPageClient />;
}
