'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, X as XIcon } from 'lucide-react';
import { ptBR } from 'date-fns/locale';
import { cn } from '~/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui';

interface DatePickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  disabled?: boolean;
}

export function DatePicker({ value, onChange, ...props }: DatePickerProps) {
  const handleSelect = (selectedDate: Date | undefined) => {
    onChange(selectedDate);
  };

  const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); // Evita que o clique no botão "X" abra o Popover
    onChange(undefined);
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={'outline'}
              className={cn(
                'w-[280px] justify-start text-left font-normal',
                !value && 'text-muted-foreground',
              )}
              disabled={props.disabled}
              {...props}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {value ? format(value, 'PPP', { locale: ptBR }) : <span>Selecione uma data</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              locale={ptBR}
              mode="single"
              selected={value}
              onSelect={handleSelect}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        {value && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClear}
            className="ml-2"
            aria-label="Limpar data"
          >
            <XIcon className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
