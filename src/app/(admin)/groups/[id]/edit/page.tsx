'use client';

import { useEffect } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { GroupFormMode } from '~/interfaces/group';
import { parseRouteId } from '~/misc/parsers';
import { GroupPageComponent } from '../../components/group-page-component';
import { useGroupDetail } from '../../contexts/group-detail-context';

const GroupEditPage = ({ params }: { params: { id: string } }) => {
  const idParam = params.id;
  const group_id = parseRouteId(idParam);

  const router = useRouter();

  const { group, fetchGroup, setMode, loading } = useGroupDetail();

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
      <GroupPageComponent type={GroupFormMode.EDIT} dataGroup={group!} loading={loading} />
    </PageLayout>
  );
};

export default GroupEditPage;
