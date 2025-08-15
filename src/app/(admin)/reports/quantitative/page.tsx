'use client';

import { useState } from 'react';
import { FaDownload, FaFileExcel } from 'react-icons/fa6';
import PageLayout from '~/components/layout/PageLayout';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui';
import { ROUTES } from '~/configs/routes';
import { QuantitativeReport } from '~/interfaces/reports';

const QuantitativePage = () => {
  const [reports] = useState<QuantitativeReport[]>([
    {
      title: 'Relatório quantitativo de Pontos IP',
      items: [
        { name: 'Viário', quantity: 57343 },
        { name: 'Ornamental', quantity: 1321 },
        { name: 'Comando', quantity: 305 },
      ],
      total: 61075,
    },
    {
      title: 'Relatório quantitativo de Luminárias',
      items: [
        { name: 'LUMINÁRIA LED LG 4 - BRIGHTFLUX', quantity: 1300 },
        { name: 'LUMINÁRIA LED LG 2 SOHARES', quantity: 5800 },
        { name: 'LUMINÁRIA LED LG 3 PHILIPS', quantity: 10350 },
      ],
      total: 17450,
    },
    {
      title: 'Relatório quantitativo de Gateways',
      items: [{ name: 'Gateway', quantity: 542 }],
      total: 0,
    },
    {
      title: 'Relatório quantitativo de Módulos de Telegestão',
      items: [{ name: 'Módulos de Telegestão', quantity: 74530 }],
      total: 0,
    },
    {
      title: 'Relatório de alertas de furto de fiação',
      items: [
        { name: 'Não verificado', quantity: 11 },
        { name: 'Furto constatado e mitigado', quantity: 7 },
        { name: 'Furto constatado e não mitigado', quantity: 2 },
      ],
      total: 20,
    },
    {
      title: 'Relatório de oscilações',
      items: [
        { name: 'Tensão', quantity: 57345 },
        { name: 'Corrente', quantity: 1421 },
      ],
      total: 61975,
    },
  ]);

  const handleGenerateReport = (title: string) => {
    console.log(`Gerando relatório: ${title}`);
  };

  const handleExportData = (title: string) => {
    console.log(`Exportando dados: ${title}`);
  };

  return (
    <PageLayout routeKey={ROUTES.REPORTS_QUANTITATIVE} title="Relatórios quantitativo de Pontos IP">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {reports.map((report, index) => (
          <Card key={index} className="h-fit">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">{report.title}</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleGenerateReport(report.title)}
                  className="text-green-600 border-green-600 hover:bg-green-50"
                >
                  <FaDownload className="w-4 h-4 mr-2" />
                  Gerar relatório
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">
                        {report.title.includes('Pontos IP')
                          ? 'Período'
                          : report.title.includes('Luminárias')
                            ? 'Tipo'
                            : report.title.includes('Gateways')
                              ? 'Tipo'
                              : report.title.includes('Módulos')
                                ? 'Tipo'
                                : report.title.includes('alertas')
                                  ? 'Status'
                                  : 'Tipo da oscilação'}
                      </TableHead>
                      <TableHead className="font-semibold text-right">Quantidade</TableHead>
                      {report.title.includes('alertas') && (
                        <TableHead className="font-semibold text-right">Percentual</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.items.map((item, itemIndex) => (
                      <TableRow key={itemIndex}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="text-right">
                          {item.quantity.toLocaleString()}
                        </TableCell>
                        {report.title.includes('alertas') && (
                          <TableCell className="text-right">
                            {((item.quantity / report.total) * 100).toFixed(0)}%
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                  {report.total > 0 && (
                    <TableFooter>
                      <TableRow className="bg-green-50">
                        <TableCell className="font-bold">TOTAL</TableCell>
                        <TableCell className="text-right font-bold">
                          {report.total.toLocaleString()}
                        </TableCell>

                        {report.title.includes('alertas') && (
                          <TableCell className="text-right font-bold">100%</TableCell>
                        )}
                      </TableRow>
                    </TableFooter>
                  )}
                </Table>
              </div>

              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => handleExportData(report.title)}
                  className="text-green-600 border-green-600 hover:bg-green-50"
                >
                  <FaFileExcel className="w-4 h-4 mr-2" />
                  Exportar dados
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageLayout>
  );
};

export default QuantitativePage;
