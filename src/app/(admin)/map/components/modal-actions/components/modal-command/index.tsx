import { useEffect, useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { LuminairesTable } from '~/app/(admin)/operation-modes/temporary/components/luminaires-table';
import { showTemporaryPublicLightingPointsAction } from '~/app/actions/operation-modes-temporary';
import Modal from '~/components/Modal';
import { Input } from '~/components/ui';
import { TemporaryPublicLightingPoint } from '~/interfaces/operation-mode-temporary';
import { Commands } from './components/command';

export const ModalCommand = ({
  show,
  setShow,
  pointIds,
}: {
  show: boolean;
  setShow: (data: boolean) => void;
  pointIds: number[];
}) => {
  console.log('ids', pointIds);
  const [isPending, startTransition] = useTransition();

  const [points, setPoints] = useState<TemporaryPublicLightingPoint[]>([]);
  const [multipleModules, setMultipleModules] = useState<TemporaryPublicLightingPoint[]>([]);

  // const multipleModules = points.filter((point) => point.remote_management_modules.length > 1);

  const form = useForm({});

  useEffect(() => {
    startTransition(async () => {
      try {
        const response = await showTemporaryPublicLightingPointsAction(pointIds);
        if (response.success && response.data) {
          const multiples = response?.data.filter(
            (point) => point.remote_management_modules.length > 1,
          ) as TemporaryPublicLightingPoint[];

          setPoints(response.data as TemporaryPublicLightingPoint[]);
          setMultipleModules(multiples);
        } else {
          console.log('deu erro nessa bagaça', response);
        }
      } catch (error) {
        console.error(error);
      }
    });
  }, [pointIds]);
  return (
    <Modal
      open={show}
      onClose={() => setShow(false)}
      title={'Comandos do(s) Ponto(s) IP'}
      size="xl"
    >
      <div className="h-[80vh] flex flex-col">
        {/* Pontos ips com apenas um modulo */}
        <div className="flex-shrink-0 mb-6">
          <h3 className="text-base font-semibold py-1 mb-4">Pontos IP selecionados</h3>
          <div className="text-sm text-gray-600 mb-2">Etiqueta do Ponto IP</div>
          <div className="grid grid-cols-5 gap-3 max-h-[200px] overflow-y-auto p-2 border rounded">
            {points.map((point) => (
              <Input
                key={`input-${point.id}`}
                type="text"
                readOnly
                value={point.tag}
                className="text-center text-sm"
              />
            ))}
          </div>
        </div>

        {!!multipleModules.length && (
          <div className="flex-shrink-0 mb-6">
            <h3 className="text-base font-semibold py-1 mb-4">Pontos IP com mútipĺas luminarias</h3>
            <Controller
              control={form.control}
              name="selected_module_ids"
              render={({ field }) => (
                <LuminairesTable<TemporaryPublicLightingPoint>
                  data={multipleModules}
                  noDataMessage="Nenhum ponto selecionado"
                  selectedModules={new Set(field.value || [])}
                  onSelectionChange={(selected_module_ids) => {
                    field.onChange(selected_module_ids);
                  }}
                  showTitle={false}
                  readOnly={isPending}
                  error={``}
                />
              )}
            />
          </div>
        )}
        <Commands />
      </div>
    </Modal>
  );
};
