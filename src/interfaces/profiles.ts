// src/types/api.ts
import { PaginationLinks, PaginationMeta } from './pagination';

export interface ListProfilesResponseData {
  message?: string;
  data?: Profile[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface Permission {
  name: string;
  label: string;
  group: string;
  group_identifier: string;
}

export interface PermissionsResponse {
  message?: string;
  data?: Permission[];
  links?: PaginationLinks;
  meta?: PaginationMeta;
}

export interface GroupedPermission {
  group: string;
  group_identifier: string;
  permissions: { name: string; label: string }[];
}

export interface Profile {
  id: number;
  name: string;
  status: number;
  permissions: Permission[];
}

export interface GetProfilesParams {
  name?: string;
  status?: string; // '1' para ativo, '0' para inativo, ou '' para todos
  page?: number;
  per_page?: number;
}

export interface CreateProfilePayload {
  name: string;
  permissions: string[];
}

export interface UpsertProfileResponse {
  data?: Profile;
  message?: string;
}

export interface GroupedPermissions {
  group: string;
  group_identifier: string;
  permissions: {
    name: string;
    label: string;
  }[];
}

export interface NewProfileFormProps {
  groupedPermissions: GroupedPermissions[];
}

export interface UpdateProfilePayload {
  id: number;
  name: string;
  status: number;
  permissions: string[];
}

export interface EditProfileFormProps {
  groupedPermissions: GroupedPermissions[];
  profileData: Profile;
  read_only?: boolean; // Adicionado para controlar se é somente leitura
}

export interface EditProfilePageProps {
  params: {
    id: string;
  };
}
