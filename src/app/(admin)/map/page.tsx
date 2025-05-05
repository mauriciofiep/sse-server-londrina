// src/app/map/page.tsx
'use client';
import PageLayout from '~/components/layout/PageLayout';
import MapWrapper from '~/app/(admin)/map/components/map-wrapper';

import { Button } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import TemporaryModePointSelector from '~/app/(admin)/operation-modes/temporary/helpers/temporary-mode-point-selector';
import { useRouter } from 'next/navigation';

export default function Map() {
  const router = useRouter();

  const handleTemporaryModeCreate = () => {
    TemporaryModePointSelector.set([1, 2, 3, 4, 40]);
    router.push(ROUTES.OPERATION_MODES_TEMPORARY_NEW);
  };

  return (
    <PageLayout routeKey={ROUTES.MAP} title="Mapa">
      <MapWrapper />
      <Button type="button" onClick={handleTemporaryModeCreate}>
        Modos de operação temporário
      </Button>
    </PageLayout>
  );
}
