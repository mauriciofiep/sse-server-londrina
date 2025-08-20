import { Input, Label } from '~/components/ui';

// Configuração de quais campos devem ser exibidos
interface CommandFormConfig {
  showCommand?: boolean;
  showDateTime?: boolean;
  showUser?: boolean;
  showModule?: boolean;
  showDuration?: boolean;
  showCanceled?: boolean;
  showDateTimeCanceled?: boolean;
  showPontIP?: boolean;
  showPower?: boolean;
  showVersion?: boolean;
}

// Tipos predefinidos para diferentes variações
export type CommandFormType = 'onOff' | 'dimerize' | 'reset';

interface CommandFormProps {
  data?: unknown;
  type?: CommandFormType;
}

// Configurações predefinidas para cada tipo
const getConfigByType = (type: CommandFormType): CommandFormConfig => {
  const configs: Record<CommandFormType, CommandFormConfig> = {
    onOff: {
      showCommand: true,
      showDateTime: true,
      showUser: true,
      showModule: true,
      showDuration: true,
      showCanceled: true,
      showDateTimeCanceled: true,
      showPontIP: true,
    },
    dimerize: {
      showCommand: true,
      showDateTime: true,
      showUser: true,
      showModule: true,
      showDuration: true,
      showCanceled: true,
      showDateTimeCanceled: true,
      showPontIP: true,
      showPower: true,
    },
    reset: {
      showCommand: true,
      showDateTime: true,
      showUser: true,
      showModule: true,
      showVersion: true,
      showPontIP: true,
    },
  };
  return configs[type];
};

const BasicDetailsForm = ({ type = 'onOff' }: CommandFormProps) => {
  const finalConfig = getConfigByType(type);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Comando */}
      {finalConfig.showCommand && (
        <div className="space-y-2">
          <Label htmlFor="comando">Comando</Label>
          <Input id="comando" value={'LIGAR'} disabled />
        </div>
      )}

      {/* Data e hora do comando */}
      {finalConfig.showDateTime && (
        <div className="space-y-2">
          <Label htmlFor="dataHoraComando">Data e hora do comando</Label>
          <div className="flex gap-2">
            <Input
              id="dataHoraComando"
              value={'25/07/2024 - 17:00:00'}
              disabled
              className="flex-1"
            />
          </div>
        </div>
      )}

      {/* Usuário */}
      {finalConfig.showUser && (
        <div className="space-y-2">
          <Label htmlFor="usuario">Usuário</Label>
          <Input id="usuario" value={'Mauricio Honorio'} disabled />
        </div>
      )}

      {/* Módulo de Telegesto */}
      {finalConfig.showModule && (
        <div className="space-y-2">
          <Label htmlFor="moduloTelegesto">Módulo de Telegesto</Label>
          <Input id="moduloTelegesto" value={'1234'} disabled />
        </div>
      )}

      {/* Duração planejada do comando */}
      {finalConfig.showDuration && (
        <div className="space-y-2">
          <Label htmlFor="duracaoComando">Duração planejada do comando</Label>
          <Input id="duracaoComando" value={'120s'} disabled />
        </div>
      )}

      {/* Potência */}
      {finalConfig.showPower && (
        <div className="space-y-2">
          <Label htmlFor="potencia">Potência</Label>
          <Input id="potencia" value={'123'} disabled />
        </div>
      )}

      {/* Comando cancelado? */}
      {finalConfig.showCanceled && (
        <div className="space-y-2">
          <Label>Comando cancelado?</Label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input type="radio" name="comandoCancelado" value="sim" disabled />
              <span>Sim</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="comandoCancelado" value="nao" checked disabled />
              <span>Não</span>
            </label>
          </div>
        </div>
      )}

      {/* Data e hora do cancelamento */}
      {finalConfig.showDateTimeCanceled && (
        <div className="space-y-2">
          <Label htmlFor="dataHoraCancelamento">Data e hora do cancelamento</Label>
          <Input id="dataHoraCancelamento" value={'---'} disabled />
        </div>
      )}

      {/* Etiqueta do Ponto IP */}
      {finalConfig.showPontIP && (
        <div className="space-y-2">
          <Label htmlFor="etiquetaPontoIP">Etiqueta do Ponto IP</Label>
          <Input id="etiquetaPontoIP" value={'123456'} disabled />
        </div>
      )}

      {/* Versão */}
      {finalConfig.showVersion && (
        <div className="space-y-2">
          <Label htmlFor="versao">Versão</Label>
          <Input id="versao" value={'10.5.4'} disabled />
        </div>
      )}
    </div>
  );
};

export default BasicDetailsForm;
