import React from 'react';
import { GroupFormMode } from '~/interfaces/group';

interface LegendMapProps {
  type: GroupFormMode;
}

interface LegendItemProps {
  label: string;
  fillColor: string;
  borderColor: string;
}

const LegendItem: React.FC<LegendItemProps> = ({ label, fillColor, borderColor }) => (
  <span className="flex items-center gap-1">
    <span
      className="inline-block w-3 h-3 rounded-full border"
      style={{ backgroundColor: fillColor, borderColor }}
    />
    {label}
  </span>
);

export const LegendMap = ({ type }: LegendMapProps) => {
  if (type !== GroupFormMode.VIEW && type !== GroupFormMode.EDIT) return null;
  return (
    <small className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2">
      <span className="me-1 font-bold">Legendas:</span>
      <LegendItem label="Pertence ao grupo" fillColor="green" borderColor="darkgreen" />
      <LegendItem label="Pertencem aos subgrupos" fillColor="orange" borderColor="darkorange" />
    </small>
  );
};
