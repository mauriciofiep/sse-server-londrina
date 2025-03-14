// components/ui/PageHeader.tsx

interface PageHeaderProps {
  title: string;
  description?: string;
  buttons?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description, buttons }) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between bg-white mb-2">
      <div>
        <h1 className="font-bold text-lg">{title}</h1>
        {description && <p className="text-sm text-gray-600 mt-2">{description}</p>}
      </div>
      {buttons}
    </div>
  );
};

export default PageHeader;
