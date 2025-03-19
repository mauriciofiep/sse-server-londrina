// components/ui/UserPageLayout.tsx

import { ReactNode } from 'react';
import PageHeader from '../PageHeader';
import { AuthorizeRoute } from '../AuthorizeRoute';
import { LoadingSpinner } from '../ui';

interface PageLayoutProps {
  title: string;
  description?: string;
  children: ReactNode;
  routeKey: string;
  buttons?: ReactNode;
  loading?: boolean;
}

const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  description,
  children,
  routeKey,
  buttons,
  loading = false,
}) => {
  const newDescription = loading ? 'Carregando dados do módulo...' : description;

  return (
    <AuthorizeRoute routeKey={routeKey}>
      <PageHeader title={title} description={newDescription} buttons={buttons} />
      {loading ? (
        <div className="flex justify-center items-center">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="flex-1 overflow-hidden">{children}</div>
      )}
    </AuthorizeRoute>
  );
};

export default PageLayout;
