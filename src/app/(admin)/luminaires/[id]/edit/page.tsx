// app/(admin)/luminaires/[id]/edit/page.tsx

import React from 'react';
import EditLuminairePageClient from '../../components/EditLuminaireContent';

export default function EditLuminairePage() {
  // Page-level (server) code, se precisar. Normalmente basta retornar o client component.
  return <EditLuminairePageClient />;
}
