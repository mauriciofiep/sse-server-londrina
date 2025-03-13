'use client';
import React, { ReactNode, useState } from 'react';
import { Button } from '../ui';
import { FaSliders } from 'react-icons/fa6';

interface CardFiltersProps {
  children: ReactNode;
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl';
}
export const CardFilters: React.FC<CardFiltersProps> = ({ children, breakpoint = 'sm' }) => {
  const [showFilters, setShowFilters] = useState<boolean>(false);

  return (
    <div className="flex flex-col">
      <Button
        className={`${breakpoint ?? 'sm'}:hidden`}
        variant="outlineGreen"
        onClick={() => setShowFilters(!showFilters)}
      >
        <FaSliders />
        <span>Filtrar dados</span>
      </Button>

      <div
        className={`flex flex-col gap-2 p-2 ${breakpoint ?? 'sm'}:flex-row
        ${showFilters ? 'block' : `hidden ${breakpoint ?? 'sm'}:flex`}`}
      >
        {children}
      </div>
    </div>
  );
};
