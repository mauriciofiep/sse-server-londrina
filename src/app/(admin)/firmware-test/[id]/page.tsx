'use client';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { Column, DataTable } from '~/components/DataTable';
import PageLayout from '~/components/layout/PageLayout';
import { Button, Card } from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import InputFieldFake from '../components/input-fake';
interface FirmwareTestList {
  id: number;
  point: string;
  module: string;
  status: string;
}

interface FirmwareTestListSituation {
  id: number;
  situation: string;
  qtd: string;
  percentual: string;
}

const ViewFirmwareTestPage = () => {
  const router = useRouter();
  const columns: Column<FirmwareTestList>[] = useMemo(
    () => [
      {
        key: 'point',
        header: 'Ponto IP',
        render: (item) => <span>{item.point}</span>,
      },
      {
        key: 'module',
        header: 'Modulo de telegestão',
        render: (item) => <span>{item.module}</span>,
      },
      {
        key: 'status',
        header: 'Situação da atualização',
        render: (item) => <span>{item?.status}</span>,
      },
    ],
    [],
  );

  const columnsSituation: Column<FirmwareTestListSituation>[] = useMemo(
    () => [
      {
        key: 'situation',
        header: 'Situação',
        render: (item) => <span>{item.situation}</span>,
      },
      {
        key: 'qtd',
        header: 'Quantidade',
        render: (item) => <span>{item.qtd}</span>,
      },
      {
        key: 'percentual',
        header: 'Percentual',
        render: (item) => <span>{item?.percentual}</span>,
      },
    ],
    [],
  );

  return (
    <PageLayout
      routeKey={ROUTES.FIRMWARE_TEST_SHOW(1)}
      title="Teste de Firmware"
      description="Detalhes do processo de teste de atualização de firmware"
    >
      <Card className=" component-card space-y-4 p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InputFieldFake label="Processo" value="14/04/2025 - 15:32:38" />
          <InputFieldFake label="Versão" value="2.1" />
          <InputFieldFake label="Usuário" value="João da Silva" />
          <InputFieldFake label="Situação do processo" value="Em andamento" />
        </div>
        <InputFieldFake
          label="Observação"
          value="Lorem ipsum dolor sit, amet consectetur adipisicing elit. Animi repudiandae earum ut error, assumenda esse sed. Earum, et cumque. Quasi culpa, error laborum eos perspiciatis quidem molestiae eligendi iusto est?"
        />
        <DataTable<FirmwareTestList>
          columns={columns}
          data={[
            {
              id: 1,
              point: '100001',
              module: '346234',
              status: 'Atualizado',
            },
            {
              id: 2,
              point: '100002',
              module: '4567',
              status: 'Processo de atualização iniciado',
            },
            {
              id: 3,
              point: '100003',
              module: '1093',
              status: 'Falha de atualização',
            },
            {
              id: 4,
              point: '100004',
              module: '1093',
              status: 'Sem resposta',
            },
            {
              id: 5,
              point: '100005',
              module: '1093',
              status: 'Módulo notificado',
            },
            {
              id: 6,
              point: '100006',
              module: '1093',
              status: 'Notificando necessidade de atualização',
            },
          ]}
          // loading={isPending}
          noDataMessage="Nenhum registro encontrado."
        />

        <hr />

        <div className="border rounded-md p-1">
          <DataTable<FirmwareTestListSituation>
            columns={columnsSituation}
            data={[
              {
                id: 1,
                situation: 'Notificando Módulo',
                qtd: '10',
                percentual: '10%',
              },
              {
                id: 2,
                situation: 'Módulo notificado',
                qtd: '5',
                percentual: '15%',
              },
              {
                id: 3,
                situation: 'Processo de atualização iniciado',
                qtd: '20',
                percentual: '23%',
              },
              {
                id: 4,
                situation: 'Atualização',
                qtd: '30',
                percentual: '33%',
              },
              {
                id: 5,
                situation: 'Falha de atualização',
                qtd: '3',
                percentual: '46%',
              },
            ]}
            // loading={isPending}
            noDataMessage="Nenhum registro encontrado."
          />
        </div>

        <div className="flex justify-between">
          <Button
            type="button"
            variant={'outlineGreen'}
            onClick={() => router.push(ROUTES.FIRMWARE_TEST)}
          >
            Voltar
          </Button>
          <Button type="button">Gerar arquivo dos módulos não atualizado</Button>
        </div>
      </Card>
    </PageLayout>
  );
};
// Detalhes do processo de teste de atualização de firmware
export default ViewFirmwareTestPage;
