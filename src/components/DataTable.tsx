'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ScrollArea,
} from '@/components/ui'; // Ajuste o import de acordo com seu setup shadcn

/**
 * Definição de um objeto de coluna.
 * @property key: Identificador único da coluna
 * @property header: Nome que aparece no header
 * @property width?: Largura opcional (ex: "w-[200px]")
 * @property className?: Classes extras na <th>
 * @property render: Função que recebe o item e retorna conteúdo React para a célula
 */
export interface Column<T> {
  key: string;
  header: string | React.ReactNode;
  width?: string;
  className?: string;
  render: (item: T) => React.ReactNode;
}

/**
 * Props do componente DataTable
 * @property columns: Array de colunas
 * @property data: Array de dados tipados
 * @property loading?: Se está carregando
 * @property error?: Mensagem de erro (string ou ReactNode)
 * @property noDataMessage?: Mensagem quando data.length === 0
 * @property maxHeight?: Altura máxima do ScrollArea (padrão "calc(100vh - 350px)")
 */
interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  error?: React.ReactNode | string;
  noDataMessage?: string;
  maxHeight?: string;
}

export function DataTable<T extends { id?: number | string }>(props: DataTableProps<T>) {
  const {
    columns,
    data,
    loading = false,
    error,
    noDataMessage = 'Nenhum registro encontrado.',
    maxHeight = 'calc(100vh - 350px)',
  } = props;

  // Se estiver carregando
  if (loading) {
    return <div className="p-4 text-center">Carregando...</div>;
  }

  // Se houve erro
  if (error) {
    return <div className="p-4 text-center text-red-500">{error}</div>;
  }

  // Se não há dados
  if (!data || data.length === 0) {
    return <div className="p-4 text-center text-gray-500">{noDataMessage}</div>;
  }

  return (
    <ScrollArea style={{ maxHeight }}>
      <Table>
        {/* Cabeçalho fixo */}
        <TableHeader className="sticky top-0 bg-background z-10">
          <TableRow>
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={`${col.width ?? ''} ${col.className ?? ''} font-semibold`}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => {
            // Usa item.id como chave, se existir. Se não, use outro identificador único
            const rowKey = item.id ?? JSON.stringify(item);
            return (
              <TableRow key={rowKey}>
                {columns.map((col) => (
                  <TableCell key={col.key}>{col.render(item)}</TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}
