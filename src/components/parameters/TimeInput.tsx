// components/TimeInput.tsx
import React from 'react';
import { Input } from '../ui';

export const TimeInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => {
  const [value, setValue] = React.useState<string>((props.value as string) || '');

  console.log('value', value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    // Atualiza o valor do input
    setValue(inputValue);

    // Validação do formato "HH:mm"
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (inputValue === '' || timeRegex.test(inputValue)) {
      // Propaga o evento para o formulário, se necessário
      if (props.onChange) {
        props.onChange(e);
      }
    }
  };

  return (
    <div className="flex flex-col">
      <Input type="text" {...props} value={value} onChange={handleChange} placeholder="HH:mm" />
    </div>
  );
};
