import { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Authorize } from '~/components/Authorize';
import {
  Button,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import { Accordion } from '~/components/ui/accordion';
import { Switch } from '~/components/ui/switch';
import { CommandType, RESET_TYPE_OPTIONS } from '~/constants/command';
import { PlatformParameters } from '~/interfaces/parameters';
import sessionStorageHelper from '~/misc/session-storage-helper';
import { CommandSendFormData } from '~/validations/commands';
import AttentionCard from '../attention-card';
import NumericField from '../form/numeric-field';
import { NodeItem } from './item';

export const Commands = ({
  onSubmit,
  formAction,
  isPending,
}: {
  onSubmit: () => void;
  formAction: UseFormReturn<CommandSendFormData>;
  isPending?: boolean;
}) => {
  const parameters = sessionStorageHelper.get<PlatformParameters>('parameters-platform');
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>([]);
  const [isLightOn, setIsLightOn] = useState(false);
  const [selectedPower, setSelectedPower] = useState<number | undefined>();
  const [selectedResetType, setSelectedResetType] = useState<number | undefined>(undefined);

  const handleDimming = () => {
    if (selectedPower) {
      formAction.setValue('action', CommandType.TURN_ON_DIMMING);
      formAction.setValue('p', selectedPower);
      onSubmit();
    }
  };

  const handleReset = () => {
    if (selectedResetType !== undefined) {
      formAction.setValue('action', CommandType.RESET_LIGHTNING);
      formAction.setValue('tr', selectedResetType);
      onSubmit();
    }
  };

  const handleRequestStatus = () => {
    console.log('Solicitando STATUS');
  };

  const handleFirmwareUpdate = () => {
    console.log('Atualizando firmware com arquivo:');
  };

  return (
    <>
      <h3 className="text-base font-semibold py-1 mb-4">Comandos</h3>
      <div className="flex-1 px-2">
        <Accordion
          type="multiple"
          value={openAccordionItems}
          onValueChange={setOpenAccordionItems}
          className="w-full"
        >
          <Authorize permission="send_command_turn_on_off">
            <NodeItem value="on-off" title="Ligar / Desligar">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 space-y-3">
                  <div className="flex items-center gap-3">
                    <span>Desligar</span>
                    <Switch
                      checked={isLightOn}
                      onCheckedChange={() => setIsLightOn(!isLightOn)}
                      aria-readonly
                    />
                    <span>Ligar</span>
                  </div>

                  <NumericField
                    label="Temporizador para voltar ao modo padrão"
                    name="timer"
                    placeholder="segundos"
                    value={String(parameters?.max_command_duration)}
                    unit="min"
                    readOnly
                  />

                  <AttentionCard />
                </div>
                <div className="md:col-span-5 flex justify-center md:justify-end items-center p-4 md:p-0">
                  <Button
                    type="button"
                    onClick={() => {
                      formAction.setValue(
                        'action',
                        isLightOn ? CommandType.TURN_ON : CommandType.TURN_OFF,
                      );
                      onSubmit();
                    }}
                    className="font-semibold bg-green-600 hover:bg-green-700 w-full md:w-auto"
                    disabled={isPending}
                  >
                    Enviar comando {isLightOn ? 'LIGAR' : 'DESLIGAR'}
                  </Button>
                </div>
              </div>
            </NodeItem>
          </Authorize>

          <Authorize permission="send_command_dim">
            <NodeItem value="dimming" title="Dimerizar">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 space-y-3">
                  <NumericField
                    label="Potência"
                    name="p"
                    placeholder="%"
                    unit="%"
                    value={String(selectedPower?.toString())}
                    onChange={(value) => {
                      setSelectedPower(value);
                    }}
                    min={0}
                    max={100}
                    step={5}
                  />
                  <NumericField
                    label="Temporizador para voltar ao modo padrão"
                    name="timer"
                    placeholder="segundos"
                    value={String(parameters?.max_command_duration)}
                    unit="min"
                    readOnly
                  />
                  <AttentionCard />
                </div>
                <div className="md:col-span-5 flex justify-center md:justify-end items-center p-4 md:p-0">
                  <Button
                    type="button"
                    onClick={handleDimming}
                    disabled={selectedPower === undefined || isPending}
                    className="font-semibold bg-green-600 hover:bg-green-700"
                  >
                    Enviar comando DIMERIZAR
                  </Button>
                </div>
              </div>
            </NodeItem>
          </Authorize>

          <Authorize permission="send_command_status">
            <NodeItem value="status" title="Solicitar Status">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Ponto IP:</span>
                      <span className="font-medium">GM023</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Módulo de Telegestão:</span>
                      <span className="font-medium">123456</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Direção:</span>
                      <span className="font-medium">Sul</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-medium text-green-600">Luminária Ligada</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Observação:</span>
                      <span className="font-medium">100%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Corrente:</span>
                      <span className="font-medium">1.295 A</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Tensão:</span>
                      <span className="font-medium">220.25 V</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Potência:</span>
                      <span className="font-medium">524.28 W</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fator de potência:</span>
                      <span className="font-medium">80.878 kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span>RSSI:</span>
                      <span className="font-medium">????????</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Data e Hora da Obtenção do Status:</span>
                      <span className="font-medium">15/07/2024 - 17:26:16</span>
                    </div>
                  </div>
                </div>
                <div className="flex justify-center">
                  <Button
                    type="button"
                    onClick={handleRequestStatus}
                    className="font-semibold bg-green-600 hover:bg-green-700"
                    disabled={isPending}
                  >
                    Enviar comando SOLICITAR STATUS
                  </Button>
                </div>
              </div>
            </NodeItem>
          </Authorize>

          <Authorize permission="send_command_reset">
            <NodeItem value="reset" title="Reset">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 space-y-3">
                  <div>
                    <Label className="font-semibold text-gray-500">Tipo do comando reset</Label>
                    <Select
                      value={selectedResetType?.toString()}
                      onValueChange={(value) => {
                        setSelectedResetType(Number(value));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo do comando reset" />
                      </SelectTrigger>
                      <SelectContent>
                        {RESET_TYPE_OPTIONS.map((resetType) => (
                          <SelectItem key={resetType.value} value={resetType.value}>
                            {resetType.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="md:col-span-5 flex justify-center md:justify-end items-center p-4 md:p-0">
                  <Button
                    type="button"
                    onClick={handleReset}
                    disabled={selectedResetType === undefined || isPending}
                    className="font-semibold bg-green-600 hover:bg-green-700"
                  >
                    Enviar comando RESET
                  </Button>
                </div>
              </div>
            </NodeItem>
          </Authorize>

          <Authorize permission="send_command_firmware_update">
            <NodeItem value="firmware" title="Atualizar Firmware">
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">Atualizar firmware</div>

                <div className="flex justify-center gap-4">
                  <Button
                    type="button"
                    onClick={handleFirmwareUpdate}
                    className="font-semibold bg-green-600 hover:bg-green-700 px-8"
                    disabled={isPending}
                  >
                    Enviar comando Atualizar Firmware
                  </Button>
                </div>
              </div>
            </NodeItem>
          </Authorize>
        </Accordion>
      </div>
    </>
  );
};
