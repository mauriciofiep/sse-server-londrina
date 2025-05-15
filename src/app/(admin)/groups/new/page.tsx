'use client';

import React from 'react';

import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { GroupPageComponent } from '../components/group-page-component';
import { GroupFormMode } from '~/interfaces/group';

const GroupNewPage = () => {
  return (
    <PageLayout routeKey={ROUTES.GROUPS} title="Cadastrar Grupo">
      <GroupPageComponent type={GroupFormMode.CREATE} />
    </PageLayout>
  );
};

export default GroupNewPage;
