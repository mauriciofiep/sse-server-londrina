'use client';

import React from 'react';

import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { GroupPageComponent } from './components/group-page-component';
import { GroupFormMode } from '~/interfaces/group';

const GroupPage = () => {
  return (
    <PageLayout routeKey={ROUTES.GROUPS} title="Grupos">
      <GroupPageComponent type={GroupFormMode.LIST} />
    </PageLayout>
  );
};

export default GroupPage;
