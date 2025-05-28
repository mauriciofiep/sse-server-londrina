import { Column, DataTable } from '~/components/DataTable';
import { GroupFormMode, GroupListPoint } from '~/interfaces/group';

interface GroupPointsListProps {
  points: GroupListPoint[];
  columns: Column<GroupListPoint>[];
  mode?: GroupFormMode;
}

export function GroupPointsList({ points, columns, mode }: GroupPointsListProps) {
  if (mode === GroupFormMode.LIST) return;
  return (
    <div className="col-span-12 xl:col-span-3">
      <div className="bg-card rounded-lg border h-full flex flex-col">
        <div className="flex-1 overflow-y-auto max-h-[22rem] xl:max-h-[calc(300px+28rem)] 2xl:max-h-[calc(300px+18rem)]">
          <DataTable<GroupListPoint>
            columns={columns}
            data={points}
            noDataMessage="Nenhum ponto selecionado."
          />
        </div>
      </div>
    </div>
  );
}
