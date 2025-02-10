// src/app/map/page.tsx
import MapWrapper from '~/app/(admin)/map/components/map-wrapper';
import PageLayout from '~/components/layout/PageLayout';
import { ROUTES } from '~/configs/routes';

export default function Map() {
  return (
    <PageLayout routeKey={ROUTES.MAP} title="Mapa">
      <MapWrapper />
    </PageLayout>
  );
}
