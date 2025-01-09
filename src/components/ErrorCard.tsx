// components/ui/ErrorCard.tsx

import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { ROUTES } from '~/configs/routes';

interface ErrorCardProps {
  title: string;
  errorMessage?: string;
  backRoute?: string;
}

const ErrorCard: React.FC<ErrorCardProps> = ({
  title,
  errorMessage = 'Ocorreu um erro desconhecido.',
  backRoute = ROUTES.USERS,
}) => {
  return (
    <div className="mt-4">
      <Card className="p-4">
        <CardHeader>
          <CardTitle className="text-red-600">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-500">{errorMessage}</p>
          <div className="flex justify-end mt-4">
            <Link href={backRoute}>
              <Button variant="outline">Voltar</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorCard;
