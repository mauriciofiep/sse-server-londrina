'use client';

import React from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { useRouter } from 'next/navigation';
import { GroupFormMode } from '~/interfaces/group';
import { GroupPageComponent } from '../../components/group-page-component';

const GroupNewSubgroupPage = ({ params }: { params: { id: string } }) => {
  const parentGroupId = parseInt(params.id, 10);
  const router = useRouter();

  if (isNaN(parentGroupId) || parentGroupId <= 0 || parentGroupId.toString() !== params.id.trim()) {
    router.push(ROUTES.GROUPS);
    return;
  }

  return (
    <PageLayout routeKey={ROUTES.GROUPS} title="Cadastrar Subgrupo">
      <GroupPageComponent type={GroupFormMode.CREATE} />
    </PageLayout>
  );
};

export default GroupNewSubgroupPage;
