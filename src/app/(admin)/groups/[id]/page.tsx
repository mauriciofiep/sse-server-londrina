'use client';

import React, { useEffect } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { useRouter } from 'next/navigation';
import { GroupFormMode } from '~/interfaces/group';
import { GroupPageComponent } from '../components/group-page-component';
import { useGroupDetail } from '../contexts/group-detail-context';

const GroupViewPage = ({ params }: { params: { id: string } }) => {
  const group_id = parseInt(params.id, 10);
  const router = useRouter();

  const { group, fetchGroup } = useGroupDetail();

  useEffect(() => {
    const isValidIdFormat =
      !isNaN(group_id) && group_id > 0 && group_id.toString() === params.id.trim();

    if (!isValidIdFormat) {
      router.push(ROUTES.GROUPS);
    } else {
      fetchGroup(group_id);
    }
  }, [group_id, router, params, fetchGroup]);
  return (
    <PageLayout routeKey={ROUTES.GROUPS} title={`Visualizar grupo: ${group?.name ?? ''}`}>
      <GroupPageComponent type={GroupFormMode.VIEW} dataGroup={group!} />
    </PageLayout>
  );
};

export default GroupViewPage;
