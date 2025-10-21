import { Input } from '@/components/ui';
import React from 'react';

interface InputMACFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
}

export const InputMACField: React.FC<InputMACFieldProps> = ({
  value,
  onChange,
  placeholder = '00:00:00:00:00:00:00:00',
  maxLength = 23,
  ...props
}) => {
  // Normaliza o valor (remove ":" se existirem e depois formata)
  const formatDisplay = (rawMac: string): string => {
    if (!rawMac) return '';
    const cleaned = rawMac.replace(/[^0-9A-Fa-f]/g, '');
    return cleaned.match(/.{1,2}/g)?.join(':') || '';
  };

  // Garante que o retorno tenha ":" mesmo que o usuário digite sem
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const userInput = e.target.value;
    const cleaned = userInput.replace(/[^0-9A-Fa-f]/g, '');
    const formatted = cleaned.match(/.{1,2}/g)?.join(':') || '';
    onChange(formatted); // Retorna COM ":"
  };

  // Exibe sempre formatado
  const displayValue = formatDisplay(value);

  return (
    <Input
      type="text"
      {...props}
      value={displayValue}
      onChange={handleChange}
      placeholder={placeholder}
      maxLength={maxLength}
    />
  );
};
