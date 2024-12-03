// src/components/MapWrapper.tsx
import { FileX } from 'lucide-react';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('./map'), { ssr: false });

const MapWrapper = () => {
  return (
    <div className="h-screen w-full">
      <Map />
    </div>
  );
};

export default MapWrapper;
