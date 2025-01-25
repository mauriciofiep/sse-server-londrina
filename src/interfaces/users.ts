import { PaginationLinks, PaginationMeta } from './pagination';
import { Profile } from './profiles';

export interface ListUsersResponseData {
  message?: string;
  data?: User[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface User {
  id: number;
  name: string;
  email: string;
  status: number;
  profile_id: number;
  profile: string;
}

export interface GetUsersParams {
  name?: string;
  email?: string;
  status?: string;
  profile_id?: string;
  page?: number;
  per_page?: number;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  profile_id: number;
}

export interface NewUserFormProps {
  profiles: Profile[];
}

export interface UpdateUserPayload {
  name: string;
  email: string;
  profile_id: number;
  status: number;
}

export interface UpdateUserMePayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface UserResponse {
  data?: User;
  message?: string;
}

export interface EditUserPageProps {
  params: {
    id: string;
  };
}

export interface EditUserFormProps {
  userData: User;
  profiles: Profile[];
  read_only?: boolean; // se true, campos desabilitados e sem botão de salvar
}

export interface EditUserMeFormProps {
  userData: User;
}
