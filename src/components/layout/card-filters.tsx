'use client';
import React, { ReactNode, useCallback, useEffect, useId, useState } from 'react';
import { Button } from '../ui';
import { FaSliders } from 'react-icons/fa6';

interface CardFiltersProps {
  children: ReactNode;
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl';
}
const breakpointClasses: Record<string, { hidden: string; flexRow: string }> = {
  sm: { hidden: 'sm:hidden', flexRow: 'sm:flex-row' },
  md: { hidden: 'md:hidden', flexRow: 'md:flex-row' },
  lg: { hidden: 'lg:hidden', flexRow: 'lg:flex-row' },
  xl: { hidden: 'xl:hidden', flexRow: 'xl:flex-row' },
};

const breakpoints: Record<string, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export const CardFilters: React.FC<CardFiltersProps> = ({ children, breakpoint = 'sm' }) => {
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const filterContentId = useId();

  const handleResize = useCallback(() => {
    const minWidth = breakpoints[breakpoint] ?? 640;
    if (window.innerWidth >= minWidth) {
      setShowFilters(true);
    } else {
      if (!document.activeElement?.tagName.toLowerCase().includes('input')) {
        setShowFilters(false);
      }
    }
  }, [breakpoint]);

  useEffect(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  return (
    <div className="flex flex-col mb-3">
      <Button
        className={breakpointClasses[breakpoint].hidden}
        variant="outlineGreen"
        onClick={() => setShowFilters(!showFilters)}
        aria-expanded={showFilters}
        aria-controls={filterContentId}
      >
        <FaSliders />
        <span>Filtrar dados</span>
      </Button>

      <div
        id={filterContentId}
        className={`flex flex-col gap-4 p-2 ${breakpointClasses[breakpoint].flexRow}
        ${showFilters ? 'flex' : `hidden `} flex-wrap`}
      >
        {children}
      </div>
    </div>
  );
};
