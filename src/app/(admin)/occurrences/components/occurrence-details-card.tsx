import { Card } from '~/components/ui';
import { OccurrenceProps } from '~/interfaces/occurrences';
import { apiFormatDate } from '~/misc/api-format-date';
import { getOccurrenceLabel } from '../helpers/select-options';

interface OccurrenceDetailsCardProps {
  occurrence: OccurrenceProps;
  className?: string;
}
const OccurrenceDetailsCard = ({ occurrence, className }: OccurrenceDetailsCardProps) => {
  return (
    <Card className={`p-2 rounded-none shadow-none ${className}`}>
      <div className="pb-5 font-bold">
        <div>#{occurrence?.id}</div>
        <div>{apiFormatDate({ date: occurrence?.date_time_registration })}</div>
      </div>
      <p>{getOccurrenceLabel(occurrence?.type)}</p>
      <div className="grid grid-cols-1 gap-1 pt-2">
        <div>
          <span className="font-semibold">Módulo de telegestão: </span>
          {occurrence?.remote_management_module.mac}
        </div>
        <div>
          <span className="font-semibold">Luminária: </span>
          {occurrence?.luminaire_model.model}
        </div>
        <div>
          <span className="font-semibold">Direção: </span>
          {occurrence?.luminaire_model?.direction ?? '--'}
        </div>
        <div>
          <span className="font-semibold">Tensão: </span>
          {occurrence?.telemetry.voltage != null ? `${occurrence.telemetry.voltage}V` : '--'}
        </div>
        <div>
          <span className="font-semibold">Corrente: </span>
          {occurrence?.telemetry.current != null ? `${occurrence?.telemetry.current} mA` : '--'}
        </div>
      </div>
    </Card>
  );
};

export default OccurrenceDetailsCard;
