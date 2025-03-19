export interface Telemanagement {
  id?: number;
  description: string;
  lux_to_turn_off_the_lamp: number;
  lux_to_turn_on_the_lamp: number;
  time_to_send_status: number;
  status?: number;
}

export interface GetTelemanagementParams {
  description?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface TelemanagementFormProps {
  telemanagement?: Telemanagement;
}

export type CreateTelemanagementPayload = Omit<Telemanagement, 'id' | 'status'>;
export type UpdateTelemanagementPayload = Omit<Telemanagement, 'id'>;
