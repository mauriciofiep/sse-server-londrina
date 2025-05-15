import { Column, DataTable } from '~/components/DataTable';
import { GroupFormMode, GroupPublicLightingPoint } from '~/interfaces/group';

interface GroupPointsListProps {
  points: GroupPublicLightingPoint[];
  columns: Column<GroupPublicLightingPoint>[];
  mode?: GroupFormMode;
}

export function GroupPointsList({ points, columns, mode }: GroupPointsListProps) {
  if (mode === GroupFormMode.LIST) return;
  return (
    <div className="col-span-12 xl:col-span-4">
      <div className="bg-card rounded-lg border py-1 h-full">
        <div className="h-[calc(300px+6rem)] overflow-y-auto">
          <DataTable<GroupPublicLightingPoint>
            columns={columns}
            data={points}
            noDataMessage="Nenhum ponto selecionado."
          />
        </div>
      </div>
    </div>
  );
}
