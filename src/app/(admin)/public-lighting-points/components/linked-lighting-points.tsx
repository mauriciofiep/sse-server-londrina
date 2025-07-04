import React from 'react';

interface LinkedLightingPointsProps {
  isPending: boolean;
  readOnly: boolean;
}
export default function LinkedLightingPoints({ isPending, readOnly }: LinkedLightingPointsProps) {
  console.log('LinkedLightingPoints component rendered', { isPending, readOnly });
  return <div>linked-lighting-points</div>;
}
