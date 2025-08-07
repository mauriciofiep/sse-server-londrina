import { Input } from '~/components/ui';

interface Point {
  id: string;
  tag: string;
}

interface SelectedPointsListProps {
  points: Point[];
}

export const SelectedPointsList = ({ points }: SelectedPointsListProps) => {
  return (
    <div className="flex-shrink-0 mb-6">
      <h3 className="text-base font-semibold py-1 mb-4">Pontos IP selecionados</h3>
      <div className="text-sm text-gray-600 mb-2">Etiqueta do Ponto IP</div>
      <div className="grid grid-cols-5 gap-3 max-h-[200px] overflow-y-auto p-2 border rounded">
        {points.map((point) => (
          <Input
            key={`input-${point.id}`}
            type="text"
            readOnly
            value={point.tag}
            className="text-center text-sm"
          />
        ))}
      </div>
    </div>
  );
};
