import InputFieldFake from '~/app/(admin)/firmware-test/components/input-fake';
import { getDirectionLabel, getPointTypeLabel } from '~/constants/point';
import { PointInfo } from '../../interfaces/point-info';

const LightingPointInfo = ({ pointInfo }: { pointInfo: PointInfo | undefined }) => {
  return (
    <div className="space-y-2">
      <h3 className="text-base font-semibold border-b py-1 mb-3">Identificação</h3>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-6 lg:col-span-4">
          <InputFieldFake label="Etiqueta" value={pointInfo?.tag || '-'} />
        </div>
        <div className="col-span-12 md:col-span-6 lg:col-span-4">
          <InputFieldFake label="Tipo" value={getPointTypeLabel(pointInfo?.point_type) || '-'} />
        </div>
        <div className="col-span-12 md:col-span-6 lg:col-span-4">
          <InputFieldFake label="Região" value={getDirectionLabel(pointInfo?.region) || '-'} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <InputFieldFake label="Grupo" value={pointInfo?.group || '-'} />
        <InputFieldFake label="Endereço" value={pointInfo?.full_address || '-'} />
      </div>
    </div>
  );
};

export default LightingPointInfo;
