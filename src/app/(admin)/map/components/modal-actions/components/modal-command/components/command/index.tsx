import { useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Authorize } from '~/components/Authorize';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui';
import { Accordion } from '~/components/ui/accordion';
import { Switch } from '~/components/ui/switch';
import { CommandType } from '~/constants/command';
import { PlatformParameters } from '~/interfaces/parameters';
import sessionStorageHelper from '~/misc/session-storage-helper';
import { CommandSendFormData } from '~/validations/commands';
import AttentionCard from '../attention-card';
import NumericField from '../form/numeric-field';
import { NodeItem } from './item';

export const Commands = ({
  onSubmit,
  formAction,
}: {
  onSubmit: () => void;
  formAction: UseFormReturn<CommandSendFormData>;
}) => {
  const parameters = sessionStorageHelper.get<PlatformParameters>('parameters-platform');
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>([]);
  const [isLightOn, setIsLightOn] = useState(false);
  const [selectedPower, setSelectedPower] = useState<number | undefined>();
  const [selectedPoint, setSelectedPoint] = useState<string>('');
  const [firmwareFile, setFirmwareFile] = useState<File | null>(null);

  const mockPoints = ['100005238', '100005239', '100005240'];
  const powerOptions = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  const handleDimming = () => {
    if (selectedPower) {
      formAction.setValue('action', CommandType.TURN_ON_DIMMING);
      formAction.setValue('p', selectedPower);
      onSubmit();
    }
  };

  const handleReset = () => {
    console.log('Enviando comando RESET para ponto:', selectedPoint);
  };

  const handleRequestStatus = () => {
    console.log('Solicitando STATUS');
  };

  const handleFirmwareUpdate = () => {
    if (firmwareFile) {
      console.log('Atualizando firmware com arquivo:', firmwareFile.name);
    }
  };

  return (
    <>
      <h3 className="text-base font-semibold py-1 mb-4">Comandos</h3>
      <div className="flex-1 overflow-y-auto px-2">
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
                    unit="s"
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
                  <div>
                    <Label className="font-semibold text-gray-500">Potência</Label>
                    <Select
                      value={selectedPower?.toString()}
                      onValueChange={(value) => setSelectedPower(Number(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="10%" />
                      </SelectTrigger>
                      <SelectContent>
                        {powerOptions.map((power) => (
                          <SelectItem key={power} value={power.toString()}>
                            {power}%
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="font-semibold text-gray-500">
                      Temporizador para voltar ao modo padrão
                    </Label>
                    <Input name="timer-dimming" placeholder="120 s" />
                  </div>
                  <AttentionCard />
                </div>
                <div className="md:col-span-5 flex justify-center md:justify-end items-center p-4 md:p-0">
                  <Button
                    type="button"
                    onClick={handleDimming}
                    disabled={!selectedPower}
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
                    <Select value={selectedPoint} onValueChange={setSelectedPoint}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o no do comando reset" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockPoints.map((point) => (
                          <SelectItem key={point} value={point}>
                            Ponto {point}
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
                    disabled={!selectedPoint}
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
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="font-semibold text-gray-500 mb-2 block">
                      Tentar todo do novo Firmware
                    </Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center">
                      <input
                        type="file"
                        accept=".bin,.hex,.fw"
                        onChange={(e) => setFirmwareFile(e.target.files?.[0] || null)}
                        className="hidden"
                        id="firmware-upload"
                      />
                      <label
                        htmlFor="firmware-upload"
                        className="cursor-pointer text-sm text-gray-600 hover:text-gray-800"
                      >
                        {firmwareFile ? firmwareFile.name : 'Clique para selecionar arquivo'}
                      </label>
                    </div>
                  </div>

                  <div>
                    <Label className="font-semibold text-gray-500 mb-2 block">
                      Tentar do Frane do novo Firmware
                    </Label>
                    <div className="text-sm text-gray-600 p-4 border rounded-md h-[80px] flex items-center">
                      Frane do Firmware conforme histórico especificado no item anterior
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-4">
                  <Button
                    type="button"
                    onClick={handleFirmwareUpdate}
                    disabled={!firmwareFile}
                    className="font-semibold bg-green-600 hover:bg-green-700 px-8"
                  >
                    Enviar comando Atualizar Firmware
                  </Button>
                  <Button type="button" variant="outline" className="px-8">
                    Cancelar da Atualização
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
