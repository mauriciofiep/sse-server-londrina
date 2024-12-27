// components/ui/UserPageLayout.tsx

import { ReactNode } from 'react';
import PageHeader from '../PageHeader';

interface PageLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

const PageLayout: React.FC<PageLayoutProps> = ({ title, description, children }) => {
  return (
    <div className="flex-1 flex flex-col overflow-hidden mx-8">
      <PageHeader title={title} description={description} />
      <div className="flex-1 overflow-hidden mt-4">{children}</div>
    </div>
  );
};

export default PageLayout;
