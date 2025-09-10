import { useEffect, useState } from 'react';
import { getLatestCommandsByPoint } from '~/app/(admin)/map/components/modal-actions/components/modal-command/utils/get-latest-command-by-point';
import { CommandStatus } from '~/interfaces/commands';

export const useLatestCommandsByPoint = (status: CommandStatus[]) => {
  const [data, setData] = useState<Record<string, CommandStatus[]>>({});

  useEffect(() => {
    const response = getLatestCommandsByPoint(status);
    setData(response);
  }, [status]);

  return data;
};
