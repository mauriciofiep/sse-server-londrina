'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { GroupFormMode } from '~/interfaces/group';
import { useGroupDetail } from './contexts/group-detail-context';
import { GroupPageComponent } from './components/group-page-component';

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
