import React from 'react';
import { GroupFormMode } from '~/interfaces/group';
import { BELONGS_TO_OTHER_GROUPS_SVG } from '../../../helpers/map-icons';

interface LegendMapProps {
  type: GroupFormMode;
}

interface LegendItemProps {
  label: string;
  fillColor?: string;
  borderColor?: string;
  iconSvg?: string;
}

const LegendItem: React.FC<LegendItemProps> = ({ label, fillColor, borderColor, iconSvg }) => (
  <span className="flex items-center gap-1">
    {iconSvg ? (
      <span className="inline-block w-4 h-4" dangerouslySetInnerHTML={{ __html: iconSvg }} />
    ) : (
      <span
        className="inline-block w-3 h-3 rounded-full border"
        style={{ backgroundColor: fillColor, borderColor }}
      />
    )}
    {label}
  </span>
);

export const LegendMap = ({ type }: LegendMapProps) => {
  if (type !== GroupFormMode.VIEW && type !== GroupFormMode.EDIT) return null;
  return (
    <small className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2">
      <span className="me-1 font-bold">Legendas:</span>
      <LegendItem label="Pertence ao grupo" fillColor="green" borderColor="darkgreen" />
      <LegendItem
        label="Pertencem aos subgrupos do grupo atual"
        fillColor="orange"
        borderColor="darkorange"
      />
      <LegendItem label="Pertence a outro grupo" iconSvg={BELONGS_TO_OTHER_GROUPS_SVG} />
    </small>
  );
};
