'use client';

import { useEffect, useState, useTransition } from 'react';
import { FaFileExcel } from 'react-icons/fa6';
import {
  getColumnLabel,
  getTotalPercentage,
  getTotalValue,
  isTheftAlertReport,
} from '~/app/(admin)/reports/quantitative/helpers/report-utils';
import { transformApiResponsesToReports } from '~/app/(admin)/reports/quantitative/helpers/transform-quantitative-reports';
import {
  getQuantitativeReport,
  QuantitativeReportEndpoint,
} from '~/app/actions/quantitative-report';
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
import { REPORTS_ORDER } from '~/constants/reports';
import { useMessageDialog } from '~/contexts/MessageDialogContext';
import { QuantitativeReport, QuantitativeReportTotal } from '~/interfaces/reports';
import { downloadFile } from '~/misc/download-file';

const QuantitativePage = () => {
  const [isPending, startTransition] = useTransition();
  const { showError } = useMessageDialog();

  const [reports, setReports] = useState<QuantitativeReport[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAllReports();
  }, []);

  const loadAllReports = async () => {
    startTransition(async () => {
      try {
        setError(null);

        const promises = REPORTS_ORDER.map((endpoint) => getQuantitativeReport(endpoint));
        const responses = await Promise.all(promises);

        const hasError = responses.some((response) => !response.success);
        if (hasError) {
          throw new Error('Erro ao carregar alguns relatórios');
        }

        const data = responses.map((response) => response.data!);

        const transformedReports = transformApiResponsesToReports(data);

        setReports(transformedReports);
      } catch (err) {
        console.error('Erro ao carregar relatórios:', err);
        setError('Erro ao carregar os relatórios. Tente novamente mais tarde.');
      }
    });
  };

  const handleExportData = async (type: QuantitativeReportEndpoint, title: string) => {
    console.log(`Exportando dados: ${type}`);

    const endpoint = `/reports/quantity/${type}/export`;
    await downloadFile(endpoint, {
      type: 'xlsx',
      filename: `${title}.xlsx`,
      onError: (error) => {
        showError('Erro', [`Falha ao exportar dados: ${error.message}`]);
      },
    });
  };

  if (isPending && reports.length === 0) {
    return (
      <PageLayout routeKey={ROUTES.REPORTS_QUANTITATIVE} title="Relatórios Quantitativos">
        <div className="flex justify-center items-center min-h-[400px]">
          <p className="text-gray-500">Carregando relatórios...</p>
        </div>
      </PageLayout>
    );
  }

  if (error && reports.length === 0) {
    return (
      <PageLayout routeKey={ROUTES.REPORTS_QUANTITATIVE} title="Relatórios Quantitativos">
        <div className="flex flex-col justify-center items-center min-h-[400px] gap-4">
          <p className="text-red-500">{error}</p>
          <Button onClick={loadAllReports} variant="outline">
            Tentar novamente
          </Button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout routeKey={ROUTES.REPORTS_QUANTITATIVE} title="Relatórios Quantitativos">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {reports.map((report, index) => (
          <Card key={index} className="h-fit">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">{report.title}</CardTitle>
              </div>
            </CardHeader>

            <CardContent>
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">
                        {getColumnLabel(report.title)}
                      </TableHead>
                      <TableHead className="font-semibold text-right">Quantidade</TableHead>
                      {isTheftAlertReport(report.title) && (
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
                        {isTheftAlertReport(report.title) && (
                          <TableCell className="text-right">
                            {item.percentage ? `${item.percentage.toFixed(0)}%` : '-'}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                  {getTotalValue(report.total) > 0 && (
                    <TableFooter>
                      <TableRow className="bg-green-50">
                        <TableCell className="font-bold">TOTAL</TableCell>
                        <TableCell className="text-right font-bold">
                          {getTotalValue(report.total).toLocaleString()}
                        </TableCell>

                        {isTheftAlertReport(report.title) && (
                          <TableCell className="text-right font-bold">
                            {getTotalPercentage(report.total as QuantitativeReportTotal).toFixed(0)}
                            %
                          </TableCell>
                        )}
                      </TableRow>
                    </TableFooter>
                  )}
                </Table>
              </div>

              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => handleExportData(report.type, report.title)}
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
