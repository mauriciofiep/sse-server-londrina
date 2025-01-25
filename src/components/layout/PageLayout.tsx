// components/ui/UserPageLayout.tsx

import { ReactNode } from 'react';
import PageHeader from '../PageHeader';
import { AuthorizeRoute } from '../AuthorizeRoute';

interface PageLayoutProps {
  title: string;
  description?: string;
  children: ReactNode;
  routeKey: string;
  buttons?: ReactNode;
}

const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  description,
  children,
  routeKey,
  buttons,
}) => {
  return (
    <AuthorizeRoute routeKey={routeKey}>
      <div className="flex-1 flex flex-col overflow-hidden mx-4">
        <PageHeader title={title} description={description} buttons={buttons} />
        <div className="flex-1 overflow-hidden">{children}</div>
      </div>
    </AuthorizeRoute>
  );
};

export default PageLayout;
