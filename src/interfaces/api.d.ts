export interface ApiOptions extends RequestInit {
  headers?: Record<string, string>;
  method?: string;
  body?: BodyInit | null;
}

export interface ApiResponse<T> {
  status: number;
  data?: T;
  error?: string;
  validationErrors?: Record<string, string[]>;
}

export interface ActionResult {
  success: boolean;
  message?: string;
  error?: string;
  status?: number;
}
