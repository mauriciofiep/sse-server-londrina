// components/ui/PageHeader.tsx

interface PageHeaderProps {
  title: string;
  description: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description }) => {
  return (
    <div>
      <h1 className="font-bold text-lg mt-4">{title}</h1>
      <p className="text-sm text-gray-600 mt-2">{description}</p>
    </div>
  );
};

export default PageHeader;
