'use client';

import Link from 'next/link';
import { Authorize } from '../Authorize';
import { Button } from '@/components/ui';

interface LinkButtonProps {
  className?: string;
  label: string;
  href: string; // Rota de edição
  permission?: string; // Permissão necessária para ver o botão
  variant?: 'link' | 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'outlineGreen';
  disabled?: boolean;
  icon?: React.ReactNode;
}

export function LinkButton({
  className,
  label,
  href,
  permission,
  variant,
  disabled,
  icon,
}: LinkButtonProps) {
  return (
    <Authorize permission={permission}>
      <Button className={className} variant={variant ?? 'default'} disabled={disabled}>
        <Link href={href} className="inline-flex items-center gap-2">
          {icon}
          <span>{label}</span>
        </Link>
      </Button>
    </Authorize>
  );
}
