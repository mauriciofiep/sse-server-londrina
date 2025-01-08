import { PaginationLinks, PaginationMeta } from './pagination';

export interface ListLuminairesResponseData {
  message?: string;
  data?: Luminaire[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface Luminaire {
  id: number;
  model: string;
  additional_information?: string;
  minimum_input_voltage: number;
  maximum_input_voltage: number;
  minimum_input_current: number;
  maximum_input_current: number;
  potency: number;
  representative_color: string;
  status: number;
}

export interface GetLuminairesParams {
  model?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface CreateLuminairePayload {
  model: string;
  additional_information?: string;
  minimum_input_voltage: number;
  maximum_input_voltage: number;
  minimum_input_current: number;
  maximum_input_current: number;
  potency: number;
  representative_color: string;
}

export interface LuminaireResponse {
  data?: Luminaire;
  message?: string;
}

export interface UpdateLuminairePayload {
  model: string;
  additional_information?: string;
  minimum_input_voltage: number;
  maximum_input_voltage: number;
  minimum_input_current: number;
  maximum_input_current: number;
  potency: number;
  representative_color: string;
  status: number;
}

export interface EditLuminairePageProps {
  params: {
    id: string;
  };
}

export interface EditLuminaireFormProps {
  luminaire: Luminaire;
  read_only?: boolean; // se true; campos desabilitados e sem botão de salvar
}
