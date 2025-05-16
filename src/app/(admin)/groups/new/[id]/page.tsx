'use client';

import React, { useEffect } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { useRouter } from 'next/navigation';
import { GroupFormMode } from '~/interfaces/group';
import { useGroupDetail } from '../../contexts/group-detail-context';
import { GroupPageComponent } from '../../components/group-page-component';

const GroupNewSubgroupPage = ({ params }: { params: { id: string } }) => {
  const parentGroupId = parseInt(params.id, 10);
  const router = useRouter();
  const { group, initializeGroup } = useGroupDetail();

  useEffect(() => {
    if (
      isNaN(parentGroupId) ||
      parentGroupId <= 0 ||
      parentGroupId.toString() !== params.id.trim()
    ) {
      router.push(ROUTES.GROUPS);
    }
    initializeGroup({ group_id: parentGroupId });
  }, [initializeGroup, params.id, parentGroupId, router]);

  return (
    <PageLayout routeKey={ROUTES.GROUPS} title="Cadastrar Subgrupo">
      <GroupPageComponent type={GroupFormMode.CREATE} dataGroup={group!} />
    </PageLayout>
  );
};

export default GroupNewSubgroupPage;
