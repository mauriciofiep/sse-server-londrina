import React from 'react';
import { LEGEND_ITEMS, MODE_LEGENDS } from '~/constants/groups';
import { GroupFormMode, LegendItemProps } from '~/interfaces/group';

interface LegendMapProps {
  type: GroupFormMode;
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
  const legends = MODE_LEGENDS[type] ?? [];

  return (
    <small className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2">
      <span className="me-1 font-bold">Legendas:</span>
      {legends.map((key) => (
        <LegendItem key={key} {...LEGEND_ITEMS[key]} />
      ))}
    </small>
  );
};
