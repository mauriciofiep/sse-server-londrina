import { GroupFormMode } from '~/interfaces/group';

interface FormAndMapContainerProps {
  children: React.ReactNode;
  type: GroupFormMode;
}

export function FormAndMapContainer({ children, type }: FormAndMapContainerProps) {
  return (
    <div
      className={`col-span-12 ${type !== GroupFormMode.LIST ? 'xl:col-span-9' : ''} space-y-4`}
      style={{ zIndex: 1 }}
    >
      {children}
    </div>
  );
}
