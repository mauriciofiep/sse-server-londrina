'use client';

import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { GroupFormMode } from '~/interfaces/group';
import { GroupPageComponent } from './components/group-page-component';
import { useGroupDetail } from './contexts/group-detail-context';

const GroupPage = () => {
  const { setMode } = useGroupDetail();
  setMode(GroupFormMode.LIST);
  return (
    <PageLayout routeKey={ROUTES.GROUPS} title="Grupos">
      <GroupPageComponent type={GroupFormMode.LIST} />
    </PageLayout>
  );
};

export default GroupPage;
