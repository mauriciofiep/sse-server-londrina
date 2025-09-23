export interface ApiOptions extends RequestInit {
  headers?: Record<string, string>;
  method?: string;
  body?: BodyInit | null;
  rawResponse?: boolean;
}

export interface DefaultResponse<T> {
  success: boolean;
  statusCode: number;
  data?: T;
  message?: string;
  error?: string;
  errors?: {
    [key: string]: string[];
  };
  meta?: PaginationMeta;
  links?: PaginationLinks;
  additional?: Record<string, unknown>;
}
