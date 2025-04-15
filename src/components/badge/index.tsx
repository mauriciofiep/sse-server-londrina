type Variant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'textSuccess'
  | 'textDanger';

type Rounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

interface BadgeProps {
  label: string;
  variant?: Variant;
  rounded?: Rounded;
  className?: string;
}

export const Badge = ({
  label,
  variant = 'primary',
  rounded = 'md',
  className = '',
}: BadgeProps) => {
  const baseClasses =
    'inline-flex items-center border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 text-nowrap';

  const variantClasses = {
    primary: 'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
    secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
    success:
      'border-transparent bg-green-600 text-primary-foreground shadow hover:hover:bg-green-700',
    danger:
      'border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80',
    warning: 'border-transparent bg-yellow-300 text-yellow-700 shadow hover:bg-yellow-400',
    textSuccess: 'text-green-600 font-semibold border-none',
    textDanger: 'text-red-600 font-semibold border-none',
  };

  const roundedClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  };

  return (
    <span
      className={`${baseClasses} ${variantClasses[variant]} ${roundedClasses[rounded]} ${className}`}
    >
      {label}
    </span>
  );
};

interface BadgeCaseProps {
  value: unknown;
  cases: Record<string, { label: string; variant?: Variant }>;
  defaultCase?: { label: string; variant?: Variant };
  rounded?: Rounded;
}

export const BadgeCase = ({ value, cases, defaultCase, rounded = 'md' }: BadgeCaseProps) => {
  const stringValue = String(value);
  const config = cases[stringValue] ||
    defaultCase || { label: 'Desconhecido', variant: 'secondary' };

  return <Badge label={config.label} variant={config.variant} rounded={rounded} />;
};
