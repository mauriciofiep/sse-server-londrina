'use client';

import { Authorize } from '../Authorize';
import { Button } from '@/components/ui';

interface ActionButtonProps {
  className?: string;
  label?: string;
  onClick?: () => void; // Callback genérico para ações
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

export function ActionButton({
  className,
  label,
  onClick,
  permission,
  variant = 'actionLink',
  disabled,
  icon,
}: ActionButtonProps) {
  return (
    <Authorize permission={permission}>
      <Button className={className} variant={variant} disabled={disabled} onClick={onClick}>
        {icon && <span className="w-5 h-5 flex items-center justify-center">{icon}</span>}
        {label && label}
      </Button>
    </Authorize>
  );
}
