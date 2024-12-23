// components/DateInput.tsx
import React from 'react';
import { Input } from '../ui';

export const DateInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => {
  const [value, setValue] = React.useState<string>((props.value as string) || '');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    // Atualiza o valor do input
    setValue(inputValue);
  };

  return (
    <div className="flex flex-col">
      <Input type="text" {...props} value={value} onChange={handleChange} placeholder="DD/MM" />
    </div>
  );
};
