'use client ';
import Modal from '~/components/Modal';

import LightingPointInfo from '../components/lighting-point-info';
import MonthlyConsumption from './components/monthly-consumption';
import { useConsumptionData } from './hooks/use-consumption-data';
import { ConsumptionModalProps } from './interfaces';

const ConsumptionModal = ({ show, pointId, setShow }: ConsumptionModalProps) => {
  const {
    data: ConsumptionData,
    formFilters,
    loading,
    setFormFilters,
    handleFilter,
  } = useConsumptionData(pointId, show);

  if (!pointId || !ConsumptionData.public_lighting_point) return null;

  return (
    <Modal open={show} onClose={() => setShow(false)} title={`Consumo do Ponto IP`} size="full">
      <LightingPointInfo pointInfo={ConsumptionData.public_lighting_point} />

      <MonthlyConsumption
        data={ConsumptionData.remote_management_modules || []}
        formFilters={formFilters}
        setFormFilters={setFormFilters}
        handleFilter={handleFilter}
        loading={loading}
      />
    </Modal>
  );
};

export default ConsumptionModal;
