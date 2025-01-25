// components/DateInput.tsx
import React from 'react';
import { Input } from '../ui';

interface DateInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?: string; // Apenas string ou undefined
  onChange: (value: string | null) => void; // Função personalizada que aceita string ou null
}

export const DateInput: React.FC<DateInputProps> = ({ value, onChange, ...props }) => {
  const [internalValue, setInternalValue] = React.useState<string>(value || '');

  React.useEffect(() => {
    if (value === null || value === undefined) {
      setInternalValue('');
    } else {
      setInternalValue(value);
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setInternalValue(inputValue);
    // Converte para o formato "DD/MM" ou null
    if (inputValue.trim() === '') {
      onChange(null);
    } else {
      onChange(inputValue);
    }
  };

  return (
    <Input
      type="text"
      {...props}
      value={internalValue}
      onChange={handleChange}
      placeholder="DD/MM"
    />
  );
};
