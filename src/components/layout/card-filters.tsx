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
        className={`${breakpoint}:hidden`}
        variant="outlineGreen"
        onClick={() => setShowFilters(!showFilters)}
      >
        <FaSliders />
        <span>Filtrar dados</span>
      </Button>

      <div
        className={`flex gap-2 flex-col p-2 ${breakpoint}:flex-row
        ${showFilters ? 'block' : `hidden ${breakpoint}:flex`}`}
      >
        {children}
      </div>
    </div>
  );
};
