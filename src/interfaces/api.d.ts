export interface ApiOptions extends RequestInit {
  headers?: Record<string, string>;
  method?: string;
  body?: BodyInit | null;
}

export interface ApiResponse<T> {
  statusCode: number;
  data?: T;
  error?: string;
  errors?: {
    [key: string]: string[];
  };
}

export interface ActionResult<T> {
  success: boolean;
  message?: string;
  error?: string;
  errors?: {
    [key: string]: string[];
  };
  statusCode?: number;
  data?: T;
}
