import { DefaultSelectOptions } from '~/interfaces/default-select-options';

export const originOptions: DefaultSelectOptions[] = [
  {
    label: 'Todos',
    value: '0',
  },
  {
    label: 'Parâmetro de Telegestão',
    value: '1',
  },
  {
    label: 'Modo Operacional Padrão',
    value: '2',
  },
  {
    label: 'Modo Operacional Temporário',
    value: '3',
  },
  {
    label: 'Firmware',
    value: '4',
  },
];

export const statusOptions: DefaultSelectOptions[] = [
  {
    label: 'Todos',
    value: '0',
  },
  {
    label: 'Pendente de envio',
    value: '1',
  },
  {
    label: 'Em processo de comunicação com o módulo',
    value: '2',
  },
  {
    label: 'Aguardando módulo solicitar dados',
    value: '3',
  },
  {
    label: 'Erro com aplicação',
    value: '4',
  },
  {
    label: 'Módulo indisponível',
    value: '5',
  },
];
