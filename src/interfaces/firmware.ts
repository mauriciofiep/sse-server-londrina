import { User } from './users';

export interface FirmwareProps {
  id: number;
  name: string;
  version: string;
  user: Pick<User, 'id' | 'name'> | null;
  status: number;
  date: string | null;
  observation: string | null;
}
