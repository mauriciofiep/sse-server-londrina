// src/components/actions/ShowButton.tsx
'use client';

import Link from 'next/link';
import { Eye } from 'lucide-react';
import { Authorize } from '../Authorize';

interface ShowButtonProps {
  href: string; // Rota de exibição
  permission: string; // Permissão necessária para ver o botão
}

export function ShowButton({ href, permission }: ShowButtonProps) {
  return (
    <Authorize permission={permission}>
      <Link href={href} className="inline-flex items-center text-gray-600 hover:text-gray-800">
        <Eye className="cursor-pointer" />
      </Link>
    </Authorize>
  );
}
