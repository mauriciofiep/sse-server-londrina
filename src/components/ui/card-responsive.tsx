import { Card } from './card';

// Em vez de interface, defina como um type
type CardResponsiveProps = React.HTMLAttributes<HTMLDivElement>;

export const CardResponsive: React.FC<CardResponsiveProps> = ({ className, ...props }) => {
  return <Card className={`w-full max-w-sm ${className ?? ''}`} {...props} />;
};
