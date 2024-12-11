// src/components/Pagination.tsx
'use client';

import { useState } from 'react';
import { PaginationProps } from '~/interfaces/pagination';
import {
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui'; // ajuste conforme seu path real

export function Pagination({ meta, perPage, onPageChange, onPerPageChange }: PaginationProps) {
  const [goToPage, setGoToPage] = useState(meta.current_page.toString());

  const currentPage = meta.current_page;
  const lastPage = meta.last_page;

  // Função para ir direto à página escolhida no Select ou input
  function handleGoToPage(val: string) {
    const pageNum = Number(val);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= lastPage) {
      onPageChange(pageNum);
    }
  }

  // links de paginação (meta.links) contém anteriores, próximas e páginas numeradas
  // ex: label: "&laquo; Anterior", label: "1", "2", ... "Próximo &raquo;"
  // Podemos filtrar as páginas numéricas, caso queira, ou exibir todos.

  return (
    <div className="flex items-center justify-between mt-4">
      <div className="flex items-center space-x-2">
        <span>Linhas por página</span>
        <Select
          value={perPage.toString()}
          onValueChange={(val: string) => onPerPageChange(Number(val))}
        >
          <SelectTrigger className="w-20">
            <SelectValue placeholder={perPage.toString()} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1</SelectItem>
            <SelectItem value="5">5</SelectItem>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="20">20</SelectItem>
            <SelectItem value="50">50</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-2">
        <span>
          Página {currentPage} de {lastPage}
        </span>

        {/* Botão Primeiro */}
        <Button variant="outline" onClick={() => onPageChange(1)} disabled={currentPage === 1}>
          {'<<'}
        </Button>

        {/* Botão Anterior */}
        <Button
          variant="outline"
          onClick={() => {
            if (currentPage > 1) onPageChange(currentPage - 1);
          }}
          disabled={currentPage === 1}
        >
          {'<'}
        </Button>

        {/* Ir para a página */}
        <div className="flex items-center space-x-2">
          <span>Ir para a página</span>
          <Select
            value={goToPage}
            onValueChange={(val: string) => {
              setGoToPage(val);
              handleGoToPage(val);
            }}
          >
            <SelectTrigger className="w-24">
              <SelectValue placeholder={`${currentPage}`} />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
                <SelectItem key={p} value={p.toString()}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Botão Próximo */}
        <Button
          variant="outline"
          onClick={() => {
            if (currentPage < lastPage) onPageChange(currentPage + 1);
          }}
          disabled={currentPage === lastPage}
        >
          {'>'}
        </Button>

        {/* Botão Último */}
        <Button
          variant="outline"
          onClick={() => onPageChange(lastPage)}
          disabled={currentPage === lastPage}
        >
          {'>>'}
        </Button>
      </div>
    </div>
  );
}
