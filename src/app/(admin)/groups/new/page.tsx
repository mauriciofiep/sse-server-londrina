'use client';

import React, { useEffect } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { GroupFormMode } from '~/interfaces/group';
import { useGroupDetail } from '../contexts/group-detail-context';
import { GroupPageComponent } from '../components/group-page-component';

const GroupNewPage = () => {
  const { group, initializeGroup } = useGroupDetail();

  useEffect(() => {
    initializeGroup({});
  }, [initializeGroup]);

  return (
    <PageLayout routeKey={ROUTES.GROUPS} title="Cadastrar Grupo">
      <GroupPageComponent type={GroupFormMode.CREATE} dataGroup={group!} />
    </PageLayout>
  );
};

export default GroupNewPage;
