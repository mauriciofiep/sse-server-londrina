// components/TimeInput.tsx
import React from 'react';
import { Input } from '../ui';

interface TimeInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value?: string; // Apenas string ou undefined
  onChange: (value: string | null) => void; // Função personalizada que aceita string ou null
}

export const TimeInput: React.FC<TimeInputProps> = ({ value, onChange, ...props }) => {
  React.useEffect(() => {
    if (value === null || value === undefined) {
      onChange('');
    } else {
      const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/; // Updated regex to exclude seconds

      if (value && timeRegex.test(value)) {
        onChange(value); // No need to modify as it's already 'HH:mm'
      } else {
        // Handle cases where value might include seconds
        const formattedTime = value.slice(0, 5);
        onChange(formattedTime);
      }
    }
  }, [value, onChange]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    onChange(inputValue);
  };

  return <Input type="text" {...props} value={value} onChange={handleChange} placeholder="HH:mm" />;
};
