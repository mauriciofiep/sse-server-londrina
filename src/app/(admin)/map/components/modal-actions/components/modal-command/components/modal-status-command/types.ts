import { CommandStatus } from '~/interfaces/commands';

export interface ModalStatusCommandProps {
  show: boolean;
  status: CommandStatus[];
  setShow: (show: boolean) => void;
}
