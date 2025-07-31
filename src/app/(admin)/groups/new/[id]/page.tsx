'use client';

import { useEffect } from 'react';
import PageLayout from '~/components/layout/PageLayout';

import { useRouter } from 'next/navigation';
import { ROUTES } from '~/configs/routes';
import { GroupFormMode } from '~/interfaces/group';
import { parseRouteId } from '~/misc/parsers';
import { GroupPageComponent } from '../../components/group-page-component';
import { useGroupDetail } from '../../contexts/group-detail-context';

const GroupNewSubgroupPage = ({ params }: { params: { id: string } }) => {
  const parentGroupId = parseRouteId(params.id);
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
