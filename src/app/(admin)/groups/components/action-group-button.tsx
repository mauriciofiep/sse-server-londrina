'use client';

import { Authorize } from '~/components/Authorize';
import { SpanButton, SpanButtonProps } from '~/components/ui/spanButton';

interface ActionGroupButtonProps extends SpanButtonProps {
  label: string;
  permission?: string;
  icon: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
}

export function ActionGroupButton({
  className = 'h-7 w-7 hover:bg-transparent',
  label,
  size = 'icon',
  permission,
  variant = 'ghost',
  icon,
  onClick,
}: ActionGroupButtonProps) {
  return (
    <Authorize permission={permission}>
      <SpanButton
        variant={variant}
        size={size}
        title={label}
        onClick={onClick}
        className={className}
        aria-label={label}
      >
        {icon}
      </SpanButton>
    </Authorize>
  );
}
