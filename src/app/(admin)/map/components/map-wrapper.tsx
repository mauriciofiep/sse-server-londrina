// src/components/MapWrapper.tsx

import dynamic from 'next/dynamic';
import { Card } from '~/components/ui';

const Map = dynamic(() => import('./map'), { ssr: false });

const MapWrapper = () => {
  return (
    <Card className="p-2 flex flex-col h-full">
      <Map />
    </Card>
  );
};

export default MapWrapper;
