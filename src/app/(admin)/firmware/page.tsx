'use client';

import { CircleCheckBig, CirclePlus } from 'lucide-react';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { lastActiveFirmware, listFirmware } from '~/app/actions/firmware';
import { ActionButton, LinkButton } from '~/components/actions';
import { BadgeCase } from '~/components/badge';
import { Column, DataTable } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import Modal from '~/components/Modal';
import { Pagination } from '~/components/Pagination';
import { Button, Card, Label } from '~/components/ui';
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import { FIRMWARE_BADGE_CASES, FirmwareStatus } from '~/constants/firmware';
import { DefaultFiltersProps } from '~/interfaces/default-filters-props';
import { FirmwareProps } from '~/interfaces/firmware';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import { validateApiResponses } from '~/misc/api-error-handler';
import { apiFormatDate } from '~/misc/api-format-date';

const FirmwarePage = () => {
  const [isPending, startTransition] = useTransition();

  const [filters, setFilters] = useState<DefaultFiltersProps>({
    page: 1,
    per_page: config.pagination.perPage,
  });
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);
  const [firmware, setFirmware] = useState<FirmwareProps[]>([]);
  const [lastFirmware, setLastFirmware] = useState<FirmwareProps | null>(null);

  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedFirmware, setSelectedFirmware] = useState<FirmwareProps | null>(null);

  const columns: Column<FirmwareProps>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Nome do arquivo',
        render: (item) => <span>{item.name}</span>,
      },
      {
        key: 'version',
        header: 'Versão',
        render: (item) => <span>{item.version}</span>,
      },
      {
        key: 'user',
        header: 'Usuário avaliador',
        render: (item) => <span>{item?.user?.name ?? '--'}</span>,
      },
      {
        key: 'status',
        header: 'Situação',
        render: (item) => (
          <div className="flex items-center justify-center">
            <BadgeCase value={item.status} cases={FIRMWARE_BADGE_CASES} nowrap />
          </div>
        ),
      },
      {
        key: 'date',
        header: 'Data da avaliação',
        render: (item) => <span>{apiFormatDate({ date: item.date ?? '' })}</span>,
      },
      {
        key: 'observation',
        header: 'Observação',
        render: (item) => <span>{item.observation ?? '--'}</span>,
      },
      {
        key: 'operation ',
        header: 'Oerações',
        render: (item) => (
          <div className="text-center">
            <div className="inline-flex items-center space-x-2">
              <ActionButton
                permission="approve_reprove_firmware"
                icon={<CircleCheckBig />}
                className="p-0"
                variant="actionLink"
                onClick={() => handleAprove(item)}
                disabled={item.status !== FirmwareStatus.InTest}
              />
            </div>
          </div>
        ),
      },
    ],
    [],
  );

  const handleAprove = (item: FirmwareProps) => {
    console.log('Aprove firmware', item.id);
    setSelectedFirmware(item);
    setShowModal(true);
  };

  useEffect(() => {
    startTransition(async () => {
      try {
        const [responseFirmware, responseLastFirmware] = await Promise.all([
          listFirmware(filters),
          lastActiveFirmware(),
        ]);

        validateApiResponses([responseFirmware, responseLastFirmware]);
        setMeta(responseFirmware.meta);
        setLinks(responseFirmware.links);
        setFirmware(responseFirmware.data ?? []);
        setLastFirmware(responseLastFirmware.data ?? null);
      } catch (error) {
        console.error(error);
      }
    });
  }, [filters]);

  return (
    <PageLayout
      routeKey={ROUTES.FIRMWARE}
      title="Listagem de arquivos de Firmware"
      buttons={
        <LinkButton
          label="Novo arquivo de Firmware"
          href={ROUTES.FIRMWARE_NEW}
          permission="create_firmware_file"
          icon={<CirclePlus />}
        />
      }
    >
      <Card className="component-card">
        <Card className="flex flex-col md:flex-row justify-between items-center p-6 mb-4">
          <div>
            <span className="font-semibold">Nome do arquivo:</span> {lastFirmware?.name}
          </div>
          <div>
            <span className="font-semibold">Versão:</span> {lastFirmware?.version}
          </div>
          <div>
            <span className="font-semibold">Observação:</span> {lastFirmware?.observation}
          </div>
        </Card>
        <DataTable<FirmwareProps>
          columns={columns}
          data={firmware}
          loading={isPending}
          noDataMessage="Nenhum registro encontrado."
        />

        {meta && links && (
          <div className="mt-4">
            <Pagination
              meta={meta}
              links={links}
              perPage={filters.per_page!}
              onPageChange={(p) =>
                setFilters((prev) => ({
                  ...prev,
                  page: p,
                }))
              }
              onPerPageChange={(pp) => {
                setFilters((prev) => ({
                  ...prev,
                  per_page: pp,
                  page: 1,
                }));
              }}
            />
          </div>
        )}
      </Card>
      <Modal
        open={showModal}
        title="Avaliar arquivo de Firmware"
        onClose={() => setShowModal(false)}
        size="md"
        footer={
          <div className="flex justify-end space-x-2">
            <Button variant="outlineGreen" onClick={() => setShowModal(false)}>
              Voltar
            </Button>
            <Button
              variant="default"
              onClick={() => {
                console.log('Firmware aprovado:', selectedFirmware?.id);
                setShowModal(false);
              }}
            >
              Salvar
            </Button>
          </div>
        }
      >
        <div>
          <p>
            <span className="font-semibold">Firmware:</span> {selectedFirmware?.name}
          </p>
          <p>
            <span className="font-semibold">Versão:</span> {selectedFirmware?.version}
          </p>
        </div>
        <div className="pt-4">
          <p>Selecione a opção de avaliação desejada:</p>
          <RadioGroup
            defaultValue={FirmwareStatus.Rejected.toString()}
            className="flex flex-row gap-4 py-2"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value={FirmwareStatus.Rejected.toString()} id="r1" />
              <Label htmlFor="r1" className="font-semibold">
                Reprovado
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value={FirmwareStatus.Approved.toString()} id="r2" />
              <Label htmlFor="r2" className="font-semibold">
                Aprovado
              </Label>
            </div>
          </RadioGroup>
        </div>
      </Modal>
    </PageLayout>
  );
};

export default FirmwarePage;
