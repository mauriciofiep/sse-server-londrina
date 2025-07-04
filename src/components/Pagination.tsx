// src/components/Pagination.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { PaginationProps } from '~/interfaces/pagination';
import {
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui';

import {
  MdOutlineKeyboardArrowLeft,
  MdOutlineKeyboardArrowRight,
  MdOutlineKeyboardDoubleArrowLeft,
  MdOutlineKeyboardDoubleArrowRight,
} from 'react-icons/md';

function generatePageOptions(
  currentPage: number,
  lastPage: number,
  windowSize: number = 20,
): number[] {
  if (lastPage <= 0) return [];

  if (lastPage <= windowSize) {
    return Array.from({ length: lastPage }, (_, i) => i + 1);
  }

  const idealStartPage = currentPage - Math.floor(windowSize / 2);

  let startPage = Math.max(1, idealStartPage);

  if (startPage + windowSize - 1 > lastPage) {
    startPage = lastPage - windowSize + 1;
  }

  const endPage = startPage + windowSize - 1;

  const options: number[] = [];
  for (let i = startPage; i <= endPage; i++) {
    options.push(i);
  }
  return options;
}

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

  useEffect(() => {
    if (meta && meta.current_page) {
      setGoToPage(meta.current_page.toString());
    }
  }, [meta]);

  const pageOptions = useMemo(() => {
    return generatePageOptions(currentPage, lastPage, 20);
  }, [currentPage, lastPage]);

  return (
    <div className="flex flex-col items-center justify-between lg:flex-row gap-2">
      <div className="flex items-center gap-2">
        <span className="hidden sm:flex">Linhas por página</span>
        <span className=" flex sm:hidden">Linhas</span>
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

      <div className="flex items-center gap-2">
        <span className="hidden sm:flex">
          Página {currentPage} de {lastPage}
        </span>

        {/* Botão Primeiro */}
        <Button
          variant="outline"
          onClick={() => {
            setGoToPage('1');
            onPageChange(1);
          }}
          disabled={currentPage === 1}
          className="px-2"
        >
          <MdOutlineKeyboardDoubleArrowLeft />
        </Button>

        {/* Botão Anterior */}
        <Button
          variant="outline"
          onClick={() => {
            if (currentPage > 1) {
              const page = currentPage - 1;
              onPageChange(page);
              setGoToPage(`${page}`);
            }
          }}
          disabled={currentPage === 1}
          className="px-2"
        >
          <MdOutlineKeyboardArrowLeft />
        </Button>

        {/* Ir para a página */}
        <div className="flex items-center space-x-2">
          <span className="hidden sm:flex">Ir para a página</span>
          <span className=" flex sm:hidden">Página</span>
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
              {pageOptions.map((p) => (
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
            if (currentPage < lastPage) {
              const page = currentPage + 1;
              onPageChange(page);
              setGoToPage(`${page}`);
            }
          }}
          disabled={currentPage === lastPage}
          className="px-2"
        >
          <MdOutlineKeyboardArrowRight />
        </Button>

        {/* Botão Último */}
        <Button
          variant="outline"
          onClick={() => {
            onPageChange(lastPage);
            setGoToPage(`${lastPage}`);
          }}
          disabled={currentPage === lastPage}
          className="px-2"
        >
          <MdOutlineKeyboardDoubleArrowRight />
        </Button>
      </div>
    </div>
  );
}
