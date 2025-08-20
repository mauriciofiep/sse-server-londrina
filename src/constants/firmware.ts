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
