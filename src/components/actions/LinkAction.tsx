// src/components/actions/LinkAction.tsx
'use client';

import Link from 'next/link';
import { Authorize } from '../Authorize';

interface LinkActionProps {
  href: string; // Rota de edição
  permission: string; // Permissão necessária para ver o botão
  icon: React.ReactNode;
}

export function LinkAction({ href, permission, icon }: LinkActionProps) {
  return (
    <Authorize permission={permission}>
      <Link href={href} className="inline-flex items-center text-gray-600 hover:text-gray-800">
        {icon && <span className="w-5 h-5 flex items-center justify-center">{icon}</span>}
      </Link>
    </Authorize>
  );
}
