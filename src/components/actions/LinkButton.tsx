'use client';

import Link from 'next/link';
import { Authorize } from '../Authorize';
import { Button } from '@/components/ui';

interface LinkButtonProps {
  className?: string;
  label: string;
  href: string; // Rota de edição
  permission?: string; // Permissão necessária para ver o botão
  variant?:
    | 'link'
    | 'default'
    | 'destructive'
    | 'outline'
    | 'secondary'
    | 'ghost'
    | 'outlineGreen'
    | 'actionLink';
  disabled?: boolean;
  icon?: React.ReactNode;
}

export function LinkButton({
  className,
  label,
  href,
  permission,
  variant = 'actionLink',
  disabled,
  icon,
}: LinkButtonProps) {
  return (
    <Authorize permission={permission}>
      <Link href={href} className="inline-flex items-center gap-2">
        <Button className={className} variant={variant} disabled={disabled}>
          {icon && <span className="w-5 h-5 flex items-center justify-center">{icon}</span>}
          <span>{label}</span>
        </Button>
      </Link>
    </Authorize>
  );
}
