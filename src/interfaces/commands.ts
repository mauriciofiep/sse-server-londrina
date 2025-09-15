export interface CommandData {
  remote_management_module: number[];
  action: number;
  password: string;
  p?: number; // power (potência) numero inteiro
  tr?: number; // tempo de reset numero inteiro
}

interface ModuleResponse {
  message: string | null;
  [key: string]: string | null;
}

export interface CommandStatus {
  mac: string;
  action: number;
  action_label: string;
  status: number;
  status_label: string;
  tag: string;
  point_id: number;
  module_response: ModuleResponse;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  cancel_command?: CommandStatus;
}

export interface CommandStatusResponse {
  finished: boolean;
  commands: CommandStatus[];
}
