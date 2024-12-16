import { PaginationLinks, PaginationMeta } from './pagination';

export interface ListComponentsResponseData {
  message?: string;
  data?: Component[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface Component {
  id: number;
  name: string;
  status: number;
  additional_information: string;
  component_type_id: number;
  component_type: string;
}

export interface GetComponentsParams {
  name?: string;
  additional_information?: string;
  status?: string;
  component_type_id?: string;
  page?: number;
  per_page?: number;
}


export interface ListComponentTypeResponseData {
  message?: string;
  data?: ComponentType[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface ComponentType {
  id: number;
  name: string;
  status: number;
}

export interface CreateComponentPayload {
  name: string;
  additional_information?: string;
  component_type_id: number;
}

export interface NewComponentFormProps {
  component_types: ComponentType[];
}

export interface ComponentResponse {
  data?: Component;
  message?: string;
}

export interface UpdateComponentPayload {
  name: string;
  additional_information?: string;
  component_type_id: number;
  status: number;
}


export interface EditComponentPageProps {
  params: {
    id: string;
  };
}

export interface EditComponentFormProps {
  component: Component;
  component_types: ComponentType[];
  read_only?: boolean; // se true, campos desabilitados e sem botão de salvar
}
