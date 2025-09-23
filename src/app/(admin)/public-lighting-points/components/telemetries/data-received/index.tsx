'use client ';
import Modal from '~/components/Modal';
import Identification from './components/Identification';
import TelemetriesDataReceived from './components/telemetries';
import { useTelemetryData } from './hooks/useTelemetryData';
import { DataReceivedModalProps } from './interfaces';

const DataReceivedModal = ({ show, pointId, setShow }: DataReceivedModalProps) => {
  const telemetryData = useTelemetryData(pointId, show);

  if (!pointId) return null;

  return (
    <Modal open={show} onClose={() => setShow(false)} title={`Dados Recebidos`} size="full">
      <Identification pointInfo={telemetryData.pointInfo} />
      <TelemetriesDataReceived
        data={telemetryData.data}
        formFilters={telemetryData.formFilters}
        availableMacs={telemetryData.availableMacs}
        setFormFilters={telemetryData.setFormFilters}
        handleFilter={telemetryData.handleFilter}
        loading={telemetryData.loading}
        meta={telemetryData.meta}
        links={telemetryData.links}
        appliedFilters={telemetryData.appliedFilters}
        setAppliedFilters={telemetryData.setAppliedFilters}
      />
    </Modal>
  );
};

export default DataReceivedModal;
