// src/components/StatusSelect.tsx
'use client';

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
} from '@/components/ui';

interface StatusSelectProps {
  value: string; // '' para todos, '1' ativo, '0' inativo
  onChange: (val: string) => void;
  id?: string;
  label?: string;
  options?: { value: string; label: string }[];
  defaultValue?: string;
  placeholder?: string;
  responsive?: boolean;
}

export function SelectFilter({
  value,
  onChange,
  id = 'statusSelect',
  label = 'Status',
  options = [
    { value: '2', label: 'Todos' },
    { value: '1', label: 'Ativo' },
    { value: '0', label: 'Inativo' },
  ],
  defaultValue = '2',
  placeholder = 'Status',
  responsive = false,
}: StatusSelectProps) {
  // Converter o value interno para o Select
  // Se value === '', mostrar '2' no select para representar "Todos"
  const internalValue = value === '' ? defaultValue : value;

  function handleValueChange(val: string) {
    // Se o usuário escolher '2', quer dizer todos, então onChange('')
    onChange(val === defaultValue ? '' : val);
  }

  return (
    <div className={`${responsive ? 'w-full' : 'w-48'}`}>
      <label className="block text-sm font-medium mb-1" htmlFor={id}>
        {label}
      </label>
      <Select onValueChange={handleValueChange} value={internalValue}>
        <SelectTrigger id={id}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>{label}</SelectLabel>
            {options?.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
