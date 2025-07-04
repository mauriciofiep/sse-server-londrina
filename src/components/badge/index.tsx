type Variant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'light'
  | 'dark';
type Rounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

// Componente Badge simples (para uso direto)
interface BadgeProps {
  label: string;
  variant?: Variant;
  rounded?: Rounded;
  className?: string;
  nowrap?: boolean;
}

const badgeBaseStyles = 'inline-flex items-center px-2.5 py-0.5 text-xs font-medium';

const badgeVariantStyles = {
  primary: 'bg-primary-badge text-primary',
  secondary: 'bg-secondary-badge text-secondary-foreground',
  success: 'bg-success-badge text-primary',
  danger: 'bg-danger-badge text-danger',
  warning: 'bg-warning-badge text-warning',
  info: 'bg-info-badge text-info',
  light: 'bg-light-badge text-light-foreground',
  dark: 'bg-dark-badge text-dark-foreground',
};

const badgeRoundedStyles = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export const Badge = ({
  label,
  variant = 'primary',
  rounded = 'md',
  className = '',
  nowrap = false,
}: BadgeProps) => {
  const badgeClasses = `${nowrap && 'text-nowrap'} ${badgeBaseStyles} ${badgeVariantStyles[variant]} ${badgeRoundedStyles[rounded]} ${className}`;

  return <span className={badgeClasses}>{label}</span>;
};

// Componente BadgeCase para condições (opcional)
interface BadgeCaseProps {
  value: string | number | boolean | null;
  cases: Record<string, { label: string; variant?: Variant }>;
  defaultCase?: { label: string; variant?: Variant };
  rounded?: Rounded;
  nowrap?: boolean;
}

export const BadgeCase = ({
  value,
  cases,
  defaultCase,
  rounded = 'md',
  nowrap = false,
}: BadgeCaseProps) => {
  const stringValue = String(value);
  const config = cases[stringValue] ||
    defaultCase || { label: 'Desconhecido', variant: 'secondary' };

  return <Badge label={config.label} variant={config.variant} rounded={rounded} nowrap={nowrap} />;
};
