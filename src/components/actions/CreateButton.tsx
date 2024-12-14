'use client';

import Link from 'next/link';
import { Authorize } from '../Authorize';
import { Button } from '@/components/ui';
import { CirclePlus } from 'lucide-react';

interface CreateButtonProps {
  href: string; // Rota de edição
  permission: string; // Permissão necessária para ver o botão
}

export function CreateButton({ href, permission }: CreateButtonProps) {
  return (
    <Authorize permission={permission}>
      <Button className="w-32">
        <Link href={href} className="inline-flex items-center gap-2">
          <CirclePlus color="white" />
          <span>Novo Perfil</span>
        </Link>
      </Button>
    </Authorize>
  );
}
