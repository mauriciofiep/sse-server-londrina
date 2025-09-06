import { Input, Label } from '~/components/ui';

const NumericField = ({
  label,
  name,
  value,
  placeholder = 'informe o valor',
  unit = 's',
}: {
  label: string;
  name: string;
  value: string;
  placeholder: string;
  unit: string;
}) => {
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
          className="w-20"
          type="number"
          readOnly
        />
        {unit && <span className="ml-2">{unit}</span>}
      </div>
    </div>
  );
};

export default NumericField;
