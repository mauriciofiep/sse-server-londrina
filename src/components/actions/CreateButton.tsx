'use client';

import Link from 'next/link';
import { Authorize } from '../Authorize';
import { Button } from '@/components/ui';
import { CirclePlus } from 'lucide-react';

interface CreateButtonProps {
  name: string;
  href: string; // Rota de edição
  permission: string; // Permissão necessária para ver o botão
}

export function CreateButton({ name, href, permission }: CreateButtonProps) {
  return (
    <Authorize permission={permission}>
      <Button>
        <Link href={href} className="inline-flex items-center gap-2">
          <CirclePlus color="white" />
          <span>{name}</span>
        </Link>
      </Button>
    </Authorize>
  );
}
