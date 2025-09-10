import { Ban, CircleCheck, CirclePause, CircleX, Hourglass } from 'lucide-react';
import { FaCircleQuestion } from 'react-icons/fa6';
import { CommandStatus } from '~/interfaces/commands';
import { formatMacAddress } from '~/misc/format';
import { CountdownTimer } from '../countdown-timer';

const getStatusStyle = (status: number) => {
  switch (status) {
    case 5: // Sucesso
      return 'bg-green-100 border-green-200 text-green-800';
    case 2: // Processando
      return 'bg-yellow-100 border-yellow-200 text-yellow-800';
    case 6: // Cancelado
      return 'bg-gray-100 border-gray-200 text-gray-800';
    case 1: // Pendente
      return 'bg-blue-100 border-blue-200 text-blue-800';
    case 3: // Erro
    case 4: // Erro na conexão
      return 'bg-red-100 border-red-200 text-red-800';
    default:
      return 'bg-gray-100 border-gray-200 text-gray-800';
  }
};

const getStatusIcon = (status: number) => {
  switch (status) {
    case 5: // Sucesso
      return <CircleCheck className="w-4 h-4" />;
    case 2: // Processando
      return <Hourglass className="w-4 h-4" />;
    case 6: // Cancelado
      return <Ban className="w-4 h-4" />;
    case 1: // Pendente
      return <CirclePause className="w-4 h-4" />;
    case 3: // Erro
    case 4: // Erro na conexão
      return <CircleX className="w-4 h-4" />;
    default:
      return <FaCircleQuestion className="w-4 h-4" />;
  }
};

const getStatusColor = (status: number) => {
  switch (status) {
    case 5: // Sucesso
      return 'bg-green-600';
    case 2: // Processando
      return 'bg-yellow-600';
    case 6: // Cancelado
      return 'bg-gray-600';
    case 1: // Pendente
      return 'bg-blue-600';
    case 3: // Erro
    case 4: // Erro na conexão
      return 'bg-red-600';
    default:
      return 'bg-gray-600';
  }
};

const StatusCard = ({ command }: { command: CommandStatus }) => {
  console.log(command);
  return (
    <div
      key={command.mac}
      className={`border rounded-md p-3 shadow-sm ${getStatusStyle(command.status)}`}
    >
      <div className="flex items-center justify-center gap-2 mb-2">
        <span className="text-sm font-semibold">Comando:</span>
        <span className="text-sm">{command.action_label}</span>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm">{getStatusIcon(command.status)}</span>
        <span className="text-sm font-semibold">{command.status_label}</span>
      </div>

      <div className="flex items-center justify-between">
        <div className="font-medium text-sm">{formatMacAddress(command.mac)}</div>
        <CountdownTimer status={command.status} updatedAt={command.updated_at} />
      </div>

      {command.cancel_command && (
        <div className="flex items-center gap-2 mt-2 pt-2 ">
          <div
            className={`w-3 h-3 rounded-full ${getStatusColor(command.cancel_command.status)}`}
          />
          <small className="text-xs text-start">
            <span className="font-semibold">Cancelamento:</span>
            {command.cancel_command.status_label}
          </small>
        </div>
      )}
    </div>
  );
};

export default StatusCard;
