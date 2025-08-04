import { Control } from 'react-hook-form';
import {
  Button,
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
  Textarea,
} from '~/components/ui';
import { FormLabel } from '~/components/ui/form';
import { LightingPointFormData } from '~/interfaces/public-lighting-point';
import { parseOptionalInt } from '~/misc/parsers';

interface SelectOption {
  label: string;
  value: string;
}
interface LocalizationProps {
  control: Control<LightingPointFormData>;
  readOnly: boolean;
  hasPoint: boolean;
  regions: SelectOption[];
  states: SelectOption[];
  cities: SelectOption[];
  groups: SelectOption[];
  setMapModalOpen: (value: boolean) => void;
}
export default function Localization({
  control,
  readOnly,
  hasPoint,
  regions,
  states,
  cities,
  groups,
  setMapModalOpen,
}: LocalizationProps) {
  return (
    <>
      <h3 className="text-base font-semibold border-b py-1 mt-6 mb-4">Localização</h3>
      <div className="space-y-4">
        {/* primeira row */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
          <FormField
            control={control}
            name="latitude"
            render={({ field }) => (
              <FormItem>
                <Label htmlFor="latitude" className="font-semibold">
                  Latitude *
                </Label>
                <FormControl>
                  <Input id="latitude" placeholder="Latitude" disabled={readOnly} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="longitude"
            render={({ field }) => (
              <FormItem>
                <Label htmlFor="longitude" className="font-semibold">
                  Longitude *
                </Label>
                <FormControl>
                  <Input id="longitude" placeholder="Longitude" disabled={readOnly} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="button"
            onClick={() => setMapModalOpen(true)}
            disabled={readOnly}
            className="md:mt-7.5"
          >
            {hasPoint ? 'Editar no Mapa' : 'Obter do Mapa'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <FormField
            control={control}
            name="region"
            render={({ field }) => (
              <FormItem>
                <Label>Região</Label>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? ''}
                  disabled={readOnly}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar região" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {regions.map((option) => (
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

          <FormField
            control={control}
            name="public_place"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Logradouro</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Informe o endereço"
                    disabled={readOnly}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Número</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Informe o número"
                    disabled={readOnly}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="neighborhood"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bairro</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Informe o bairro"
                    disabled={readOnly}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="postal_code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CEP</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Informe o cep"
                    disabled={readOnly}
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="state_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number(value))}
                  value={field.value?.toString() ?? ''}
                  disabled={readOnly}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar estado" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {states.map((state) => (
                      <SelectItem key={state.value} value={state.value}>
                        {state.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="city_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cidade</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number(value))}
                  value={field.value?.toString() ?? ''}
                  disabled={readOnly || !cities.length}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar cidade" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city.value} value={city.value}>
                        {city.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-4">
            <FormField
              control={control}
              name="observation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observação</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Detalhes adicionais..."
                      disabled={readOnly}
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <FormField
            control={control}
            name="group_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grupo</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(parseOptionalInt(value));
                  }}
                  value={field.value?.toString() ?? ''}
                  disabled={readOnly}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar grupo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {groups?.length &&
                      groups.map((option) => (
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
      </div>
    </>
  );
}
