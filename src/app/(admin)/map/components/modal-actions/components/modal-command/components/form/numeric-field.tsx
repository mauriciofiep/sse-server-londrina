import { useState } from 'react';
import { Input, Label } from '~/components/ui';

const NumericField = ({
  label,
  name,
  value,
  placeholder = 'informe o valor',
  unit = 's',
  className = 'w-20',
  readOnly,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  name: string;
  value: string;
  placeholder: string;
  unit: string;
  className?: string;
  readOnly?: boolean;
  onChange?: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
}) => {
  const [error, setError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    if (!inputValue) {
      setError('');
      onChange?.(undefined);
      return;
    }

    const numValue = Number(inputValue);
    if (isNaN(numValue)) {
      setError('Valor inválido');
      return;
    }

    if (max !== undefined && numValue > max) {
      setError(`Valor máximo permitido é ${max}`);
      return;
    }

    if (min !== undefined && numValue < min) {
      setError(`Valor mínimo permitido é ${min}`);
      return;
    }

    if (step !== undefined && numValue % step !== 0) {
      setError(`Valor deve ser múltiplo de ${step}`);
      return;
    }

    setError('');
    onChange?.(numValue);
  };

  return (
    <div>
      {label && (
        <Label htmlFor={name} className="font-semibold text-gray-500">
          {label}
        </Label>
      )}
      <div className="flex items-center">
        <Input
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          className={`${className} ${error ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
          type="number"
          readOnly={readOnly}
          min={min}
          max={max}
          step={step}
          onChange={handleChange}
        />
        {unit && <span className="ml-2">{unit}</span>}
      </div>
      {error && <small className="text-red-500 mt-1">{error}</small>}
    </div>
  );
};

export default NumericField;
