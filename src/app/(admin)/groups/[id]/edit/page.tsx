'use client';

import React, { useEffect } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { ROUTES } from '~/configs/routes';
import { useRouter } from 'next/navigation';
import { GroupFormMode } from '~/interfaces/group';
import { useGroupDetail } from '../../contexts/group-detail-context';
import { GroupPageComponent } from '../../components/group-page-component';

const GroupEditPage = ({ params }: { params: { id: string } }) => {
  const idParam = params.id;
  const group_id = parseInt(idParam, 10);

  const router = useRouter();

  const { group, fetchGroup, setMode } = useGroupDetail();

  useEffect(() => {
    const isValidIdFormat =
      !isNaN(group_id) && group_id > 0 && group_id.toString() === idParam.trim();

    if (!isValidIdFormat) {
      router.push(ROUTES.GROUPS);
    } else {
      fetchGroup(group_id);
      setMode(GroupFormMode.EDIT);
    }
  }, [group_id, router, idParam, fetchGroup, setMode]);
  return (
    <PageLayout routeKey={ROUTES.GROUPS} title={`Editar grupo: ${group?.name ?? ''}`}>
      <GroupPageComponent type={GroupFormMode.EDIT} dataGroup={group!} />
    </PageLayout>
  );
};

export default GroupEditPage;
