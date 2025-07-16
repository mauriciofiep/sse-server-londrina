import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { Control, useWatch } from 'react-hook-form';
import Modal from '~/components/Modal';
import {
  Checkbox,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import { FormLabel } from '~/components/ui/form';
import { LightingPointFormData } from '~/interfaces/public-lighting-point';

interface IdentificationProps {
  control: Control<LightingPointFormData>;
  readOnly: boolean;
  isSuperPoint: boolean;
  pointTypeOptions: { label: string; value: string }[];
  setIsSuperPoint: (value: boolean) => void;
  handleValueChange: <
    TField extends keyof LightingPointFormData,
    TValue extends LightingPointFormData[TField],
  >(
    field: TField,
    value: TValue,
  ) => void;
  point_photo?: string | null;
}
export default function Identification({
  control,
  readOnly,
  isSuperPoint,
  pointTypeOptions,
  setIsSuperPoint,
  handleValueChange,
  point_photo = null,
}: IdentificationProps) {
  const photoValue = useWatch({
    control,
    name: 'photo_lighting_point',
  });

  const [preview, setPreview] = useState<string | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);

  useEffect(() => {
    // Lógica para definir a pré-visualização da imagem.
    // Prioriza um novo arquivo (File) selecionado pelo usuário.
    if (photoValue instanceof File) {
      const objectUrl = URL.createObjectURL(photoValue);
      setPreview(objectUrl);
      // Limpa a URL do objeto para evitar vazamentos de memória quando o componente for desmontado.
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      // Caso contrário, usa o valor do formulário (se for uma string de URL)
      // ou faz fallback para a foto inicial passada pela prop `point_photo`.
      setPreview(photoValue || point_photo);
    }
  }, [photoValue, point_photo]);

  return (
    <>
      <h3 className="text-base font-semibold border-b py-1 mb-4">Identificação</h3>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-9">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={control}
              name="tag"
              render={({ field: { onChange, value, ...restField } }) => (
                <FormItem>
                  <Label htmlFor="tag">Etiqueta do ponto *</Label>
                  <FormControl>
                    <Input
                      id="tag"
                      type="number"
                      placeholder="Etiqueta do ponto"
                      disabled={readOnly}
                      onChange={(e) => {
                        const value = e.target.value;
                        onChange(value === '' ? undefined : parseInt(value, 10));
                      }}
                      value={value === undefined || value === null ? '' : String(value)}
                      {...restField}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="consumer_unit_code"
              render={({ field: { onChange, value, ...restField } }) => (
                <FormItem>
                  <Label htmlFor="consumer_unit_code">Unidade Consumidora</Label>
                  <FormControl>
                    <Input
                      id="consumer_unit_code"
                      type="number"
                      placeholder="Unidade Consumidora"
                      disabled={readOnly}
                      onChange={(e) => {
                        const value = e.target.value;
                        onChange(value === '' ? undefined : parseInt(value, 10));
                      }}
                      value={value === undefined || value === null ? '' : String(value)}
                      {...restField}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="point_type"
              render={({ field }) => (
                <FormItem>
                  <Label>Tipo do ponto *</Label>
                  <Select onValueChange={field.onChange} value={field.value} disabled={readOnly}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pointTypeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="md:col-span-2 flex flex-col sm:flex-row gap-x-4 gap-y-2 pt-4">
            <FormField
              control={control}
              name="is_risk_area_for_wiring_theft"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormLabel className="font-normal">Em área de risco de furto de fiação</FormLabel>
                </FormItem>
              )}
            />
            {/* Adicionar campo de quantidade de luminarias se for super poste */}
            <FormField
              control={control}
              name="is_super"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(value) => {
                        const isChecked = value as boolean;
                        field.onChange(isChecked);
                        setIsSuperPoint(isChecked);
                        if (!isChecked) {
                          handleValueChange('luminaires_count', undefined);
                        }
                      }}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormLabel className="font-normal">É super poste</FormLabel>
                </FormItem>
              )}
            />
            {isSuperPoint && (
              <FormField
                control={control}
                name="luminaires_count"
                render={({ field: { onChange, value, ...restField } }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        id="luminaires_count"
                        type="number"
                        placeholder="Quantidade de luminarias"
                        disabled={readOnly}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange(val === '' ? undefined : parseInt(val, 10));
                        }}
                        value={value === undefined || value === null ? '' : String(value)}
                        {...restField}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
        </div>
        <div className="col-span-12 md:col-span-3">
          <FormField
            control={control}
            name="photo_lighting_point"
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            render={({ field: { value, onChange, ...restField } }) => (
              <FormItem>
                <FormLabel>Fotografia do Ponto</FormLabel>
                <FormControl>
                  <div className="flex flex-col items-center space-y-2">
                    {preview ? (
                      <div
                        className="relative h-[108px] w-full cursor-pointer overflow-hidden rounded-lg border"
                        onClick={() => setIsImageModalOpen(true)}
                        title="Visualizar imagem"
                      >
                        <Image
                          src={preview ?? point_photo}
                          alt="Pré-visualização do ponto"
                          className="object-cover transition-transform duration-300 ease-in-out hover:scale-105"
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      </div>
                    ) : (
                      <div className="flex h-[108px] w-full items-center justify-center rounded-lg bg-muted text-muted-foreground border">
                        <span>Sem imagem</span>
                      </div>
                    )}
                    <Input
                      id="photo_lighting_point"
                      type="file"
                      accept="image/*"
                      disabled={readOnly}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        onChange(file || null);
                      }}
                      className="h-[46px] bg-green-600 text-white font-medium cursor-pointer file:cursor-pointer file:bg-green-600 file:text-white file:px-4 file:py-2 file:font-medium"
                      {...restField}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
      {isImageModalOpen && preview && (
        <Modal
          open={isImageModalOpen}
          onClose={() => setIsImageModalOpen(false)}
          title="Visualização da Imagem"
          size="xl"
          showCloseButton
          showCloseButtonText="Fechar"
        >
          <div className="flex items-center justify-center p-4">
            <Image
              src={preview}
              alt="Imagem do ponto ampliada"
              width={1200}
              height={800}
              className="h-auto max-h-[80vh] w-auto rounded-md object-contain"
            />
          </div>
        </Modal>
      )}
    </>
  );
}
