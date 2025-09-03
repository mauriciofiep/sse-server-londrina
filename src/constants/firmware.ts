export enum FirmwareStatus {
  InTest = 0,
  Approved = 1,
  Rejected = 2,
}

export const FIRMWARE_STATUS_LABELS = {
  [FirmwareStatus.InTest]: 'Em teste',
  [FirmwareStatus.Approved]: 'Aprovado',
  [FirmwareStatus.Rejected]: 'Reprovado',
} as const;

export const FIRMWARE_BADGE_CASES = {
  [FirmwareStatus.InTest]: {
    label: FIRMWARE_STATUS_LABELS[FirmwareStatus.InTest],
    variant: 'warning',
  },
  [FirmwareStatus.Approved]: {
    label: FIRMWARE_STATUS_LABELS[FirmwareStatus.Approved],
    variant: 'primary',
  },
  [FirmwareStatus.Rejected]: {
    label: FIRMWARE_STATUS_LABELS[FirmwareStatus.Rejected],
    variant: 'danger',
  },
} as const;

// Testes
export enum FirmwareProcessStatus {
  InProgress = 0, // Em andamento
  Completed = 1, // Finalizada
  CompletedWithNotes = 2, // Finalizada com observações
}

export const FIRMWARE_PROCESS_STATUS_LABELS = {
  [FirmwareProcessStatus.InProgress]: 'Em andamento',
  [FirmwareProcessStatus.Completed]: 'Finalizado',
  [FirmwareProcessStatus.CompletedWithNotes]: 'Finalizado com observavções',
} as const;

export const FIRMWARE_PROCESS_STATUS_BADGE_CASES = {
  [FirmwareProcessStatus.InProgress]: {
    label: FIRMWARE_PROCESS_STATUS_LABELS[FirmwareProcessStatus.InProgress],
    variant: 'warning',
  },
  [FirmwareProcessStatus.Completed]: {
    label: FIRMWARE_PROCESS_STATUS_LABELS[FirmwareProcessStatus.Completed],
    variant: 'primary',
  },
  [FirmwareProcessStatus.CompletedWithNotes]: {
    label: FIRMWARE_PROCESS_STATUS_LABELS[FirmwareProcessStatus.CompletedWithNotes],
    variant: 'danger',
  },
} as const;
