import { useCallback, useEffect, useState } from 'react';
import { listPointTelemetryReceivedData } from '~/app/actions/public-lighting-points';
import { config } from '~/configs/config';
import { PaginationLinks, PaginationMeta } from '~/interfaces/pagination';
import {
  PointTelemetryReceivedData,
  PointTelemetryReceivedFilters,
} from '~/interfaces/public-lighting-point';
import { PointInfo } from '../../interfaces/point-info';
import { FormFilters } from '../interfaces';

export const useTelemetryData = (pointId: number | null, isOpen: boolean) => {
  const [formFilters, setFormFilters] = useState<FormFilters>({
    mac: '',
    start_date: '',
    end_date: '',
  });

  const [appliedFilters, setAppliedFilters] = useState<PointTelemetryReceivedFilters>({
    page: 1,
    per_page: config.pagination.perPage,
  });

  const [data, setData] = useState<PointTelemetryReceivedData[]>([]);
  const [pointInfo, setPointInfo] = useState<PointInfo | undefined>(undefined);
  const [availableMacs, setAvailableMacs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [links, setLinks] = useState<PaginationLinks | null>(null);

  const fetchData = useCallback(async () => {
    if (!pointId) return;

    setLoading(true);
    try {
      const response = await listPointTelemetryReceivedData(pointId, appliedFilters);
      if (response.success && response.data) {
        setData(response.data);
        setMeta(response.meta || null);
        setLinks(response.links || null);

        if (response.additional?.point) {
          setPointInfo(response.additional.point as PointInfo);
        }

        if (
          response.additional?.available_macs &&
          Array.isArray(response.additional.available_macs)
        ) {
          setAvailableMacs(response.additional.available_macs);
        }
      }
    } catch (error) {
      console.error('Erro ao buscar dados de telemetria:', error);
    } finally {
      setLoading(false);
    }
  }, [pointId, appliedFilters]);

  useEffect(() => {
    if (isOpen && pointId) {
      fetchData();
    }
  }, [isOpen, pointId, fetchData]);

  const handleFilter = useCallback(() => {
    const newFilters: PointTelemetryReceivedFilters = {
      page: 1,
      per_page: 25,
    };

    if (formFilters.mac && formFilters.mac !== '') {
      newFilters.mac = formFilters.mac;
    }
    if (formFilters.start_date && formFilters.start_date !== '') {
      newFilters.start_date = formFilters.start_date;
    }
    if (formFilters.end_date && formFilters.end_date !== '') {
      newFilters.end_date = formFilters.end_date;
    }

    setAppliedFilters(newFilters);
  }, [formFilters]);

  const resetFilters = useCallback(() => {
    setFormFilters({
      mac: '',
      start_date: '',
      end_date: '',
    });
    setAppliedFilters({
      page: 1,
      per_page: config.pagination.perPage,
    });
  }, []);

  return {
    // State
    data,
    pointInfo,
    availableMacs,
    loading,
    meta,
    links,
    formFilters,
    appliedFilters,

    // Actions
    setFormFilters,
    setAppliedFilters,
    handleFilter,
    resetFilters,
    refetch: fetchData,
  };
};
