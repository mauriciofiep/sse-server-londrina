// src/components/actions/EditButton.tsx
'use client';

import Link from 'next/link';
import { Pencil } from 'lucide-react';
import { Authorize } from '../Authorize';

interface EditButtonProps {
  href: string; // Rota de edição
  permission: string; // Permissão necessária para ver o botão
}

export function EditButton({ href, permission }: EditButtonProps) {
  return (
    <Authorize permission={permission}>
      <Link href={href} className="inline-flex items-center text-gray-600 hover:text-gray-800">
        <Pencil className="cursor-pointer" />
      </Link>
    </Authorize>
  );
}
