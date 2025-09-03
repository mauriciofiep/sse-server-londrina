'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { Control, useForm } from 'react-hook-form';
import PageLayout from '~/components/layout/PageLayout';

import dynamic from 'next/dynamic';
import {
  Button,
  Card,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { POINT_TYPE_OPTIONS } from '~/constants/point';
import { FirmwareTestFormData, firmwareTestFormSchema } from '~/validations/firmware';
import { useTestPoints } from './hooks/use-test-points';

const GeoServerMap = dynamic(() => import('~/components/map/geoserver-map'), { ssr: false });

interface SelectOption {
  value: string | number;
  label: string;
}

interface RenderSelectProps {
  control: Control<FirmwareTestFormData>;
  name: keyof FirmwareTestFormData;
  label: string;
  placeholder?: string;
  options: SelectOption[];
  isNumeric?: boolean;
}

const renderSelect = ({
  control,
  name,
  label,
  placeholder = 'Selecionar',
  options,
  isNumeric = false,
}: RenderSelectProps) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Label htmlFor={name}>{label} *</Label>
          <FormControl>
            <Select
              onValueChange={(val: string) => field.onChange(isNumeric ? Number(val) : val)}
              value={
                isNumeric
                  ? field.value === 0
                    ? ''
                    : String(field.value)
                  : String(field.value || '')
              }
            >
              <SelectTrigger id={name} className="mt-2 w-full">
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Selecionar</SelectLabel>
                  {options.map((p) => (
                    <SelectItem key={p.value} value={`${p.value}`}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

const FirmwareTestPage = () => {
  const router = useRouter();
  const initialCenter: [number, number] = [-23.3105, -51.1629];
  const fileOptions = [
    {
      value: 1,
      label: 'Arquivo 1',
    },
    {
      value: 2,
      label: 'Arquivo 2',
    },
    {
      value: 3,
      label: 'Arquivo 3',
    },
  ];

  const form = useForm<FirmwareTestFormData>({
    resolver: zodResolver(firmwareTestFormSchema),
    defaultValues: {
      file: 0,
      point_type: '',
      qtd_max: 30,
      qtd_selected: 0,
      selected_points: [],
    },
  });

  const pointType = form.watch('point_type');
  const maxPoints = form.watch('qtd_max');

  const {
    layerDefinitions,
    handlePointClick,
    handlePolygonChange,
    selectedCount,
    canSelectMorePoints,
    isAtMaxCapacity,
  } = useTestPoints({
    pointType,
    maxPoints,
    setValue: form.setValue,
  });

  return (
    <PageLayout
      routeKey={ROUTES.FIRMWARE_TEST_SHOW(1)}
      title="Teste de Firmware"
      description="Informar arquivo e selecionar pontos para teste de atualização de firmware"
    >
      <Card className="component-card">
        <Form {...form}>
          <form className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {renderSelect({
                control: form.control,
                name: 'file',
                label: 'Arquivo de teste',
                placeholder: 'Selecione arquivo de teste',
                options: fileOptions,
                isNumeric: true,
              })}

              {renderSelect({
                control: form.control,
                name: 'point_type',
                label: 'Tipo de ponto',
                placeholder: 'Selecione o tipo de ponto',
                options: POINT_TYPE_OPTIONS,
              })}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Quantidade máxima:</Label>
                <p className="text-sm text-muted-foreground">{maxPoints}</p>
              </div>
              <div>
                <Label>Quantidade selecionada:</Label>
                <p
                  className={`text-sm ${isAtMaxCapacity ? 'text-orange-600' : 'text-muted-foreground'}`}
                >
                  {selectedCount} / {maxPoints}
                  {!canSelectMorePoints && ' (Limite atingido)'}
                </p>
              </div>
            </div>
            <GeoServerMap
              center={initialCenter}
              zoom={13}
              layerDefinitions={layerDefinitions}
              enableDrawing
              minHeight="calc(100vh - 460px)"
              // readOnly={isAtMaxCapacity}
              onPointClick={handlePointClick}
              onPolygonChange={handlePolygonChange}
            />
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant={'outlineGreen'}
                onClick={() => router.push(ROUTES.FIRMWARE_TEST)}
              >
                Cancelar
              </Button>
              <Button type="button" variant={'default'}>
                Atualizar Firmware
              </Button>
            </div>
          </form>
        </Form>
      </Card>
    </PageLayout>
  );
};

export default FirmwareTestPage;
