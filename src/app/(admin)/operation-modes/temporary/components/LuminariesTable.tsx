'use client';

import * as React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui';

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
 * @property maxHeight?: Altura máxima do ScrollArea (padrão "100%")
 */
interface DataTableProps<T> {
  data: T[];
  loading?: boolean;
  error?: React.ReactNode | string;
  noDataMessage?: string;
  maxHeight?: string;
}

/**
 * Componente LuminariesTable com cabeçalhos dinâmicos por ponto IP e luminárias nas linhas.
 */
export function LuminariesTable<
  T extends { id?: number | string; description?: string; lights?: string[] },
>(props: DataTableProps<T>) {
  const { data, loading = false, error, noDataMessage = 'Nenhum registro encontrado.' } = props;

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

  // Preparar os pontos de IP (descrição) como colunas
  const ipDescriptions = data.map((item) => item.description);
  const maxLights = Math.max(...data.map((item) => item.lights?.length || 0)); // Verificar quantas luminárias há no máximo

  return (
    <div className="relative overflow-x-auto">
      <Table>
        {/* Cabeçalho fixo com pontos de IP como colunas */}
        <TableHeader className="sticky top-0 bg-background z-10 text-nowrap">
          <TableRow>
            {ipDescriptions.map((description, index) => (
              <TableHead key={index} className="font-semibold">
                {description}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* Para cada linha, vamos renderizar as luminárias */}
          {Array.from({ length: maxLights }).map((_, lightIndex) => (
            <TableRow key={lightIndex}>
              {data.map((item, ipIndex) => {
                const light = item.lights ? item.lights[lightIndex] : null;
                return <TableCell key={ipIndex}>{light ? light : ''}</TableCell>;
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
