'use client';

import * as React from 'react';

import { Label } from '@/components/ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

/**
 * Propriedades que queremos no InputMACField:
 * - value: string no formato "00:11:22:33:44:55" (pode vir vazio ou já preenchido)
 * - onChange: callback que devolve o MAC montado com ":", ex: "A1:B2:C3:DD:EE:FF"
 */
interface InputMACFieldProps {
  value?: string;
  onChange: (mac: string) => void;
  /**
   * Define se o campo deve estar desabilitado (read-only).
   */
  disabled?: boolean;
}

export function InputMACField({ value = '', onChange, disabled = false }: InputMACFieldProps) {
  // Valor "bruto" sem ":" para usar internamente no OTPInput
  const [rawValue, setRawValue] = React.useState('');

  /**
   * Ao montar (ou se "value" mudar), removemos ":" e deixamos só [0-9A-Fa-f].
   */
  React.useEffect(() => {
    if (!value) {
      setRawValue('');
      return;
    }
    // Remove ":" e converte para maiúsculas
    const cleaned = value.replace(/[^A-Fa-f0-9]/g, '').toUpperCase();
    setRawValue(cleaned);
  }, [value]);

  /**
   * Função que monta a string final XX:XX:XX:XX:XX:XX quando
   * o "rawValue" tiver até 12 caracteres hexadecimais.
   */
  function buildMacString(cleaned: string) {
    if (cleaned.length !== 12) return cleaned; // se não tiver 12 dígitos, não monta
    const pairs = cleaned.match(/.{1,2}/g) ?? [];
    return pairs.join(':');
  }

  /**
   * handleChange é chamado sempre que o usuário digitar algo nos slots do OTPInput.
   * 'newVal' aqui é a concatenação de todos os slots (SEM dois pontos).
   */
  function handleChange(newVal: string) {
    // Limpa não-hex e força maiúsculas
    const onlyHex = newVal.toUpperCase().replace(/[^0-9A-F]/g, '');

    // Atualizamos o estado interno (sem ":")
    setRawValue(onlyHex);

    // Montamos a string final com ":"
    const mac = buildMacString(onlyHex);

    // Dispara para o pai o valor já com ":"
    onChange(mac);
  }

  return (
    <InputOTP value={rawValue} maxLength={12} onChange={handleChange} disabled={disabled}>
      {/* Você pode agrupar e inserir Label ":" manualmente */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 w-full">
        {/* Grupo 1 */}
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
        </InputOTPGroup>
        <Label>:</Label>

        {/* Grupo 2 */}
        <InputOTPGroup>
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
        <Label>:</Label>

        {/* Grupo 3 */}
        <InputOTPGroup>
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
        <Label>:</Label>

        {/* Grupo 4 */}
        <InputOTPGroup>
          <InputOTPSlot index={6} />
          <InputOTPSlot index={7} />
        </InputOTPGroup>
        <Label>:</Label>

        {/* Grupo 5 */}
        <InputOTPGroup>
          <InputOTPSlot index={8} />
          <InputOTPSlot index={9} />
        </InputOTPGroup>
        <Label>:</Label>

        {/* Grupo 6 */}
        <InputOTPGroup>
          <InputOTPSlot index={10} />
          <InputOTPSlot index={11} />
        </InputOTPGroup>
      </div>
    </InputOTP>
  );
}
