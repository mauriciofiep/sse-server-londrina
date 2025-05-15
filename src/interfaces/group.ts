import { DefaultFiltersProps } from './default-filters-props';
import { OperationMode } from './operation-modes';
import { DefaultPublicLightingPoint } from './public-lighting-point';
import { Telemanagement } from './telemanagement-params';

export enum GroupFormMode {
  LIST = 'list',
  CREATE = 'create',
  EDIT = 'edit',
  VIEW = 'view',
}

export interface GroupPublicLightingPoint extends DefaultPublicLightingPoint {
  group_id: number;
  abnormality_label: string;
}

export interface Group {
  id: string | number;
  name: string;
  group_id: string | number | null;
  sub_groups: Group[];
  operating_mode?: OperationMode | number | undefined;
  telemanagement_parameter?: Telemanagement | number | undefined;
  public_lighting_points: GroupPublicLightingPoint[];
}

export interface GroupFiltersProps extends DefaultFiltersProps {
  name?: string;
}
