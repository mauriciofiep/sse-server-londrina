import React from 'react';
import { Luminaire } from '~/interfaces/luminaires';

interface LuminaireViewProps {
  luminaire: Luminaire;
}

export function LuminaireView({ luminaire }: LuminaireViewProps) {
  return (
    <>
      <h3 className="text-lg font-bold mb-8 text-center text-foreground">
        Informações da Luminária
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Coluna Esquerda */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-bold text-muted-foreground mb-1">Modelo*</label>
            <div className="border rounded-md px-3 py-2 bg-muted text-foreground text-sm">
              {luminaire?.model ?? '--'}
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-muted-foreground mb-1">
              Informações*
            </label>
            <div className="px-3 py-2 text-foreground text-sm min-h-[48px] whitespace-pre-line text-muted-foreground ">
              {luminaire?.additional_information || '—'}
            </div>
          </div>
        </div>

        {/* Coluna Direita - Tabela de dados técnicos */}
        <div>
          <table className="w-full border-separate border-spacing-y-2">
            <tbody>
              <tr>
                <td className="text-sm text-muted-foreground font-bold w-1/2">
                  Tensão de entrada (V)*
                </td>
                <td>
                  <div className="flex gap-2">
                    <div className="flex-1 border rounded-md px-3 py-2 bg-muted text-foreground text-center text-sm">
                      {luminaire?.minimum_input_voltage}
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center">Min.</span>
                  </div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <div className="flex-1 border rounded-md px-3 py-2 bg-muted text-foreground text-center text-sm">
                      {luminaire?.maximum_input_voltage}
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center">Max.</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="text-sm text-muted-foreground font-bold">
                  Corrente de entrada (mA)*
                </td>
                <td>
                  <div className="flex gap-2">
                    <div className="flex-1 border rounded-md px-3 py-2 bg-muted text-foreground text-center text-sm">
                      {luminaire?.minimum_input_current}
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center">Min.</span>
                  </div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <div className="flex-1 border rounded-md px-3 py-2 bg-muted text-foreground text-center text-sm">
                      {luminaire?.maximum_input_current}
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center">Max.</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="text-sm text-muted-foreground font-bold">Potência (W)*</td>
                <td colSpan={2}>
                  <div className="border rounded-md px-3 py-2 bg-muted text-foreground text-center text-sm">
                    {luminaire?.potency}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
