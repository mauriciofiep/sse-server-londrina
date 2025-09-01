import { Label } from '~/components/ui';

const InputFieldFake = ({ label, value }: { label: string; value: string }) => {
  return (
    <div>
      <Label className="font-semibold text-sm">{label}</Label>
      <p className="text-sm text-muted-foreground border p-1.5 rounded-md bg-muted/80">{value}</p>
    </div>
  );
};

export default InputFieldFake;
