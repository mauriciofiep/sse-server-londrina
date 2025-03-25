'use client';
import React from 'react';
import TemporaryMap from './TemporaryMap';
import { Button, Card } from '~/components/ui';
import { Column, DataTable } from '~/components/DataTable';
import { LuminariesTable } from './LuminariesTable';

interface IpPOintProps {
  id: string | number;
  ip?: string;
}
interface MultipleLuminairesProps {
  id: string | number;
  description: string;
  lights: string[];
}

const generateRandomIpPoints = (count: number) => {
  const ipPoints = [];

  for (let i = 1; i <= count; i++) {
    ipPoints.push({
      id: i,
      ip: `#${Math.floor(Math.random() * 1e7).toString(16)}`, // IP aleatório em hexadecimal
    });
  }

  return ipPoints;
};

function generateLuminariesData(
  numPoints: number,
  maxLights: number,
): { id: number; description: string; lights: string[] }[] {
  // Função que gera luminárias aleatórias
  const generateLight = (index: number) => `Luminária ${String.fromCharCode(65 + index)}`; // Luminária A, Luminária B, etc.

  // Geração de dados
  const data = [];
  for (let i = 1; i <= numPoints; i++) {
    const numLights = Math.floor(Math.random() * maxLights) + 1; // Número aleatório de luminárias (1 a maxLights)
    const lights = Array.from({ length: numLights }, (_, index) => generateLight(index));

    data.push({
      id: i,
      description: `Ponto IP ${i}`,
      lights: lights,
    });
  }

  return data;
}

export default function TemporaryModuleForm() {
  // Defina as colunas para o DataTable
  const columns: Column<IpPOintProps>[] = [
    {
      key: 'ip',
      header: 'Etiquetas dos pontos IP',
      render: (item) => item.ip,
    },
  ];
  return (
    <div className="grid grid-cols-12 gap-4">
      {/* <div className="flex-1 flex flex-col md:flex-row gap-4"> */}
      <div className="col-span-12">
        <div className="grid grid-cols-12 gap-4">
          {/* Coluna para o mapa */}
          {/* <div className="flex-1"> */}
          <div className="col-span-12 md:col-span-9 xl:col-span-10">
            <div className="font-semibold">Pontos IP selecionados</div>
            <Card className="p-2 h-[600px]">
              <TemporaryMap />
            </Card>
          </div>

          {/* <div className="flex-2"> */}
          <div className="col-span-12  md:col-span-3 xl:col-span-2">
            <div className="p-3"></div>
            <Card className="p-2">
              <div className="h-[580px] overflow-y-auto">
                <DataTable<IpPOintProps>
                  columns={columns}
                  data={generateRandomIpPoints(50)}
                  noDataMessage="Nenhum ponto selecionado."
                />
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Pontos IP com múltiplas luminárias */}
      <div className="col-span-12">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-2 flex flex-col justify-center">
            <span className="text-nowrap"> Descrição da luminaria</span>
            <div>
              <Button>Selecionar todos</Button>
            </div>
          </div>
          <div className="col-span-12 md:col-span-10">
            <div className="font-bold text-gray-500">Pontos IP com mútiplas luminárias</div>
            <div className="overflow-x-auto">
              <LuminariesTable<MultipleLuminairesProps>
                data={generateLuminariesData(50, 3)}
                noDataMessage="Nenhum ponto selecionado"
              />
            </div>
          </div>
        </div>
        <div className="p-2 mt-3 border-b-2">
          <span className="font-bold text-red-500 text-sm">Atenção: </span>Lorem ipsum, dolor sit
          amet consectetur adipisicing elit. Sed cum perferendis autem magnam.
        </div>
      </div>

      {/* Formulário */}
    </div>
  );
}
