'use client';
import { Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ActionButton } from '~/components/actions';
import { Column, DataTable } from '~/components/DataTable';
import { CardFilters } from '~/components/layout/card-filters';
import PageLayout from '~/components/layout/PageLayout';
import { Pagination } from '~/components/Pagination';
import { SelectFilter } from '~/components/SelectFilter';
import { Card, Input } from '~/components/ui';
import { config } from '~/configs/config';
import { ROUTES } from '~/configs/routes';
import {
  OperationsHistoryFiltersProps,
  OperationsHistoryProps,
} from '~/interfaces/operations-history';

const OperationsHistoryPage = () => {
  const route = useRouter();
  const [filters, setFilters] = useState<OperationsHistoryFiltersProps>({
    startDate: '',
    endDate: '',
    user: '',
    page: 1,
    per_page: config.pagination.perPage,
  });
  const response = {
    data: [
      {
        id: 1,
        dateTime: '2024-07-25T17:00:00',
        user: { id: 1, name: 'Fulano da Silva' },
        operation: 'ATUALIZAR FIRMWARE',
      },
      {
        id: 2,
        dateTime: '2024-07-25T17:05:00',
        user: { id: 2, name: 'Ciclano dos Santos' },
        operation: 'ALTERAR PARÂMETROS DA PLATAFORMA',
      },
      {
        id: 3,
        dateTime: '2024-07-25T17:10:00',
        user: { id: 3, name: 'Beltrano de Souza' },
        operation: 'DIMERIZAR',
      },
      {
        id: 4,
        dateTime: '2024-07-25T17:15:00',
        user: { id: 4, name: 'Maria Oliveira' },
        operation: 'LIGAR',
      },
      {
        id: 5,
        dateTime: '2024-07-25T17:20:00',
        user: { id: 5, name: 'João Pereira' },
        operation: 'DESLIGAR',
      },
      {
        id: 6,
        dateTime: '2024-07-25T17:25:00',
        user: { id: 6, name: 'Ana Costa' },
        operation: 'RESET',
      },
      {
        id: 7,
        dateTime: '2024-07-25T17:30:00',
        user: { id: 7, name: 'Carlos Souza' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE LUMINÁRIAS',
      },
      {
        id: 8,
        dateTime: '2024-07-25T17:35:00',
        user: { id: 8, name: 'Fernanda Lima' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE MÓDULO DE TELEGESTÃO',
      },
      {
        id: 9,
        dateTime: '2024-07-25T17:40:00',
        user: { id: 9, name: 'Pedro Henrique' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE GATEWAY',
      },
      {
        id: 10,
        dateTime: '2024-07-25T17:45:00',
        user: { id: 10, name: 'Luciana Alves' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE MODO DE OPERAÇÃO PADRÃO',
      },
      {
        id: 11,
        dateTime: '2024-07-25T17:50:00',
        user: { id: 11, name: 'Rafael Martins' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE MODO DE OPERAÇÃO TEMPORÁRIO',
      },
      {
        id: 12,
        dateTime: '2024-07-25T17:55:00',
        user: { id: 12, name: 'Camila Rocha' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE GRUPO',
      },
      {
        id: 13,
        dateTime: '2024-07-25T18:00:00',
        user: { id: 13, name: 'Gabriel Mendes' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE PONTO IP',
      },
      {
        id: 14,
        dateTime: '2024-07-25T18:05:00',
        user: { id: 14, name: 'Juliana Barros' },
        operation: 'ALTERAR PARÂMETROS DE TELEGESTÃO',
      },
      {
        id: 15,
        dateTime: '2024-07-25T18:10:00',
        user: { id: 15, name: 'André Lima' },
        operation: 'DIMERIZAR',
      },
      {
        id: 16,
        dateTime: '2024-07-25T18:15:00',
        user: { id: 16, name: 'Paula Nunes' },
        operation: 'LIGAR',
      },
      {
        id: 17,
        dateTime: '2024-07-25T18:20:00',
        user: { id: 17, name: 'Rodrigo Ferreira' },
        operation: 'DESLIGAR',
      },
      {
        id: 18,
        dateTime: '2024-07-25T18:25:00',
        user: { id: 18, name: 'Patrícia Gomes' },
        operation: 'RESET',
      },
      {
        id: 19,
        dateTime: '2024-07-25T18:30:00',
        user: { id: 19, name: 'Vinícius Araújo' },
        operation: 'ALTERAR DADOS DO FORMULÁRIO DE GRUPO',
      },
      {
        id: 20,
        dateTime: '2024-07-25T18:35:00',
        user: { id: 20, name: 'Beatriz Ribeiro' },
        operation: 'ATUALIZAR FIRMWARE',
      },
    ],
    links: {
      first: 'http://example.com/api/operations-history?page=1',
      last: 'http://example.com/api/operations-history?page=1',
      prev: null,
      next: null,
    },
    meta: {
      current_page: 1,
      from: 1,
      last_page: 1,
      links: [
        {
          url: null,
          label: '&laquo; Previous',
          active: false,
        },
        {
          url: 'http://example.com/api/operations-history?page=1',
          label: '1',
          active: true,
        },
        {
          url: null,
          label: 'Next &raquo;',
          active: false,
        },
      ],
      path: 'http://example.com/api/operations-history',
      per_page: 20,
      to: 20,
      total: 20,
    },
  };

  const columns: Column<OperationsHistoryProps>[] = useMemo(
    () => [
      {
        key: 'dateTime',
        header: 'Data e horário',
        render: (item) => <span>{item.dateTime}</span>,
      },
      {
        key: 'user',
        header: 'Usuário',
        render: (item) => <span>{item.user.name}</span>,
      },
      {
        key: 'operation',
        header: 'Operação realizada',
        render: (item) => <span>{item.operation}</span>,
      },
      {
        key: 'details',
        header: 'Detalhes',
        className: 'text-center',
        render: (item) => (
          <div className="text-center">
            <div className="inline-flex items-center space-x-2">
              <ActionButton
                permission="delete_temporary_operating_modes"
                icon={<Eye />}
                className="p-0"
                variant="actionLink"
                onClick={() => route.push(ROUTES.OPERATION_HISTORY_SHOW(item.id))}
              />
            </div>
          </div>
        ),
      },
    ],
    [route],
  );

  return (
    <PageLayout routeKey={ROUTES.OPERATION_HISTORY} title="Histórico de Operações">
      <Card className="component-card">
        <CardFilters breakpoint="md">
          <div className="w-full md:w-auto md:min-w-[320px] md:max-w-[370px] md:flex-1">
            <div>Período</div>
            <div className="flex items-center gap-2 pt-[2px]">
              <Input name="startDate" type="date" className="flex-1" />
              <span className="text-sm text-gray-500">até</span>
              <Input name="endDate" type="date" className="flex-1" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <SelectFilter
              label="Usuário"
              value={filters?.user ?? ''}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  user: val,
                  page: 1,
                }));
              }}
              options={[
                { value: '0', label: 'Todos' },
                { value: '2', label: 'Usuário 1' },
                { value: '3', label: 'Usuário 2' },
              ]}
              defaultValue="0"
            />

            <SelectFilter
              label="Operação realizada"
              value={filters?.operation ?? ''}
              onChange={(val) => {
                setFilters((prev) => ({
                  ...prev,
                  operation: val,
                  page: 1,
                }));
              }}
              options={[
                { value: '0', label: 'Todos' },
                { value: '2', label: 'Operation 1' },
                { value: '3', label: 'Operation 2' },
              ]}
              defaultValue="0"
            />
          </div>
        </CardFilters>

        <DataTable<OperationsHistoryProps>
          columns={columns}
          data={response.data}
          // loading={isPending}
          noDataMessage="Nenhum dado encontrado."
        />

        {response.meta && response.links && (
          <div className="mt-4">
            <Pagination
              meta={response.meta}
              links={response.links}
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
    </PageLayout>
  );
};

export default OperationsHistoryPage;
