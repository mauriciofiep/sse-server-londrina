import { Controller, useForm } from 'react-hook-form';
import { LuminariesTable } from '~/app/(admin)/operation-modes/temporary/components/LuminariesTable';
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
  const points: TemporaryPublicLightingPoint[] = [
    {
      id: 2,
      group_id: null,
      city_id: 4101,
      tag: '10001',
      point_type: 'V',
      is_risk_area_for_wiring_theft: false,
      consumer_unit_code: null,
      photo_lighting_point: null,
      longitude: '-51.142612',
      latitude: '-23.352553',
      region: 'S',
      postal_code: 86041180,
      public_place: 'R MILAO',
      number: 371,
      neighborhood: 'PARQUE RESIDENCIAL JOAQUIM PIZA',
      observation: null,
      abnormality: null,
      status: 1,
      remote_management_modules: [
        {
          remote_management_modules_public_lighting_point_id: 2,
          remote_management_module_id: 2,
          mac: '1019B9FBE202',
          status: 1,
          luminaireModel: null,
          operating_modes_remote_management_modules_public_lighting_points: [
            {
              id: 4,
              description: 'Módulo de operação temporário 1',
              type: 'T',
              functioning_mode: 'L',
              date_start: '2025-07-31T03:00:00.000000Z',
              time_start: '18:00:00',
              date_end: '2025-07-31T03:00:00.000000Z',
              time_end: '06:00:00',
              status: 2,
              deleted_at: null,
              created_at: '2025-07-31T19:38:45.000000Z',
              updated_at: '2025-07-31T19:38:45.000000Z',
              pivot: {
                remote_management_modules_public_lighting_point_id: 2,
                operating_mode_id: 4,
              },
            },
          ],
        },
      ],
    },
    {
      id: 3,
      group_id: null,
      city_id: 4101,
      tag: '10002',
      point_type: 'V',
      is_risk_area_for_wiring_theft: false,
      consumer_unit_code: null,
      photo_lighting_point: null,
      longitude: '-51.142926',
      latitude: '-23.353311',
      region: 'S',
      postal_code: 86041250,
      public_place: 'R VENEZA',
      number: 561,
      neighborhood: 'PARQUE RESIDENCIAL JOAQUIM PIZA',
      observation: null,
      abnormality: null,
      status: 1,
      remote_management_modules: [
        {
          remote_management_modules_public_lighting_point_id: 3,
          remote_management_module_id: 3,
          mac: '1019B9FBE203',
          status: 1,
          luminaireModel: {
            id: 3,
            model: 'Luminária Modelo 3 - C',
            additional_information: 'Descrição Luminária Modelo C',
            minimum_input_voltage: 110,
            maximum_input_voltage: 230,
            minimum_input_current: 0.6,
            maximum_input_current: 1.7,
            potency: 60,
            representative_color: '#FF0000',
            status: 1,
            created_at: '2025-07-31T19:38:51.000000Z',
            updated_at: '2025-07-31T19:38:51.000000Z',
          },
          operating_modes_remote_management_modules_public_lighting_points: [
            {
              id: 4,
              description: 'Módulo de operação temporário 1',
              type: 'T',
              functioning_mode: 'L',
              date_start: '2025-07-31T03:00:00.000000Z',
              time_start: '18:00:00',
              date_end: '2025-07-31T03:00:00.000000Z',
              time_end: '06:00:00',
              status: 2,
              deleted_at: null,
              created_at: '2025-07-31T19:38:45.000000Z',
              updated_at: '2025-07-31T19:38:45.000000Z',
              pivot: {
                remote_management_modules_public_lighting_point_id: 3,
                operating_mode_id: 4,
              },
            },
          ],
        },
      ],
    },
    {
      id: 4,
      group_id: null,
      city_id: 4101,
      tag: '10003',
      point_type: 'V',
      is_risk_area_for_wiring_theft: false,
      consumer_unit_code: null,
      photo_lighting_point: null,
      longitude: '-51.144696',
      latitude: '-23.352108',
      region: 'S',
      postal_code: 86041200,
      public_place: 'R GENOVA',
      number: 161,
      neighborhood: 'PARQUE RESIDENCIAL JOAQUIM PIZA',
      observation: null,
      abnormality: null,
      status: 1,
      remote_management_modules: [
        {
          remote_management_modules_public_lighting_point_id: 4,
          remote_management_module_id: 4,
          mac: '1019B9FBE204',
          status: 1,
          luminaireModel: null,
          operating_modes_remote_management_modules_public_lighting_points: [
            {
              id: 4,
              description: 'Módulo de operação temporário 1',
              type: 'T',
              functioning_mode: 'L',
              date_start: '2025-07-31T03:00:00.000000Z',
              time_start: '18:00:00',
              date_end: '2025-07-31T03:00:00.000000Z',
              time_end: '06:00:00',
              status: 2,
              deleted_at: null,
              created_at: '2025-07-31T19:38:45.000000Z',
              updated_at: '2025-07-31T19:38:45.000000Z',
              pivot: {
                remote_management_modules_public_lighting_point_id: 4,
                operating_mode_id: 4,
              },
            },
          ],
        },
      ],
    },
    {
      id: 5,
      group_id: null,
      city_id: 4101,
      tag: '10004',
      point_type: 'V',
      is_risk_area_for_wiring_theft: false,
      consumer_unit_code: null,
      photo_lighting_point: null,
      longitude: '-51.144245',
      latitude: '-23.351738',
      region: 'S',
      postal_code: 86041190,
      public_place: 'R FLORENCA',
      number: null,
      neighborhood: 'PARQUE RESIDENCIAL JOAQUIM PIZA',
      observation: null,
      abnormality: null,
      status: 1,
      remote_management_modules: [
        {
          remote_management_modules_public_lighting_point_id: 5,
          remote_management_module_id: 5,
          mac: '1019B9FBE205',
          status: 1,
          luminaireModel: {
            id: 5,
            model: 'Luminária Modelo 5 - E',
            additional_information: 'Descrição Luminária Modelo E',
            minimum_input_voltage: 110,
            maximum_input_voltage: 230,
            minimum_input_current: 0.6,
            maximum_input_current: 1.7,
            potency: 60,
            representative_color: '#800080',
            status: 1,
            created_at: '2025-07-31T19:38:51.000000Z',
            updated_at: '2025-07-31T19:38:51.000000Z',
          },
          operating_modes_remote_management_modules_public_lighting_points: [
            {
              id: 4,
              description: 'Módulo de operação temporário 1',
              type: 'T',
              functioning_mode: 'L',
              date_start: '2025-07-31T03:00:00.000000Z',
              time_start: '18:00:00',
              date_end: '2025-07-31T03:00:00.000000Z',
              time_end: '06:00:00',
              status: 2,
              deleted_at: null,
              created_at: '2025-07-31T19:38:45.000000Z',
              updated_at: '2025-07-31T19:38:45.000000Z',
              pivot: {
                remote_management_modules_public_lighting_point_id: 5,
                operating_mode_id: 4,
              },
            },
          ],
        },
      ],
    },
    {
      id: 1,
      group_id: null,
      city_id: 4101,
      tag: '10000',
      point_type: 'V',
      is_risk_area_for_wiring_theft: false,
      consumer_unit_code: null,
      photo_lighting_point: null,
      longitude: '-51.142594',
      latitude: '-23.353266',
      region: 'S',
      postal_code: 86041250,
      public_place: 'R VENEZA',
      number: 609,
      neighborhood: 'PARQUE RESIDENCIAL JOAQUIM PIZA',
      observation: null,
      abnormality: null,
      status: 1,
      remote_management_modules: [
        {
          remote_management_modules_public_lighting_point_id: 1,
          remote_management_module_id: 1,
          mac: '1019B9FBE201',
          status: 1,
          luminaireModel: null,
          operating_modes_remote_management_modules_public_lighting_points: [
            {
              id: 4,
              description: 'Módulo de operação temporário 1',
              type: 'T',
              functioning_mode: 'L',
              date_start: '2025-07-31T03:00:00.000000Z',
              time_start: '18:00:00',
              date_end: '2025-07-31T03:00:00.000000Z',
              time_end: '06:00:00',
              status: 2,
              deleted_at: null,
              created_at: '2025-07-31T19:38:45.000000Z',
              updated_at: '2025-07-31T19:38:45.000000Z',
              pivot: {
                remote_management_modules_public_lighting_point_id: 1,
                operating_mode_id: 4,
              },
            },
          ],
        },
        {
          remote_management_modules_public_lighting_point_id: 32,
          remote_management_module_id: 35,
          mac: '3C5EB18D6074',
          status: 1,
          luminaireModel: {
            id: 2,
            model: 'Luminária Modelo 2 - B',
            additional_information: 'Descrição Luminária Modelo B',
            minimum_input_voltage: 110,
            maximum_input_voltage: 230,
            minimum_input_current: 0.6,
            maximum_input_current: 1.7,
            potency: 60,
            representative_color: '#008000',
            status: 1,
            created_at: '2025-07-31T19:38:51.000000Z',
            updated_at: '2025-07-31T19:38:51.000000Z',
          },
          operating_modes_remote_management_modules_public_lighting_points: [],
        },
      ],
    },
  ];
  const multipleModules = points.filter((point) => point.remote_management_modules.length > 1);

  const form = useForm({});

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
                <LuminariesTable<TemporaryPublicLightingPoint>
                  data={multipleModules}
                  noDataMessage="Nenhum ponto selecionado"
                  selectedModules={new Set(field.value || [])}
                  onSelectionChange={(selected_module_ids) => {
                    console.log(selected_module_ids);
                  }}
                  showTitle={false}
                  // error={form?.formState?.errors?.selected_module_ids?.message}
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
