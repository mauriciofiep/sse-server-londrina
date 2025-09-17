import { BELONGS_TO_OTHER_GROUPS_SVG } from '~/app/(admin)/groups/helpers/map-icons';
import { GroupFormMode, LegendItemProps } from '~/interfaces/group';

// Definição dos itens de legenda como dados (separação de responsabilidades)
export const LEGEND_ITEMS: Record<string, LegendItemProps> = {
  noGroup: {
    label: 'Pontos sem grupo',
    fillColor: '#A9A9A9',
    borderColor: 'gray',
  },
  currentGroup: {
    label: 'Pertence ao grupo',
    fillColor: '#00FF00',
    borderColor: 'darkgreen',
  },
  subGroups: {
    label: 'Pertencem aos subgrupos do grupo atual',
    fillColor: '#FFA500',
    borderColor: 'darkorange',
  },
  parentGroups: {
    label: 'Pertencem aos grupos pais',
    fillColor: '#87CEEB',
    borderColor: 'darkblue',
  },
  otherGroups: {
    label: 'Pertence a outro grupo',
    iconSvg: BELONGS_TO_OTHER_GROUPS_SVG,
  },
};

// Mapeamento declarativo: mode → itens da legenda
export const MODE_LEGENDS: Record<GroupFormMode, (keyof typeof LEGEND_ITEMS)[]> = {
  [GroupFormMode.LIST]: ['noGroup', 'otherGroups'],
  [GroupFormMode.VIEW]: ['noGroup', 'currentGroup', 'subGroups', 'parentGroups', 'otherGroups'],
  [GroupFormMode.EDIT]: ['noGroup', 'currentGroup', 'subGroups', 'parentGroups', 'otherGroups'],
  [GroupFormMode.CREATE]: ['noGroup', 'currentGroup', 'otherGroups'],
};
