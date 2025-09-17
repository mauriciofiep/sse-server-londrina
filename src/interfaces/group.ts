import { z } from 'zod';
import { groupFormSchema } from '~/validations/groups';
import { DefaultFiltersProps } from './default-filters-props';
import { OperationMode } from './operation-modes';
import { DefaultPublicLightingPoint } from './public-lighting-point';
import { Telemanagement } from './telemanagement-params';

export interface LegendItemProps {
  label: string;
  fillColor?: string;
  borderColor?: string;
  iconSvg?: string;
}

export enum GroupFormMode {
  LIST = 'list',
  CREATE = 'create',
  EDIT = 'edit',
  VIEW = 'view',
}

export interface GroupPublicLightingPoint extends DefaultPublicLightingPoint {
  group_id: number;
  abnormality_label: string;

  // Para manipulação do objeto
  original_group_id?: number | undefined;
}

export interface GroupListPoint {
  id: number;
  tag: string;
}

export interface Group {
  id: number;
  name: string;
  group_id: number | null;
  sub_groups: Group[];
  operating_mode?: OperationMode | number | undefined;
  telemanagement_parameter?: Telemanagement | number | undefined;
  public_lighting_points: Array<{
    id: number;
    tag: string;
    group_id: number;
  }>;
  apply_telemanagement_parameters_for_subgroups?: boolean;
  apply_operation_parameters_for_subgroups?: boolean;
}

export interface GroupFiltersProps extends DefaultFiltersProps {
  name?: string;
}

export type GroupFormData = z.infer<typeof groupFormSchema>;
