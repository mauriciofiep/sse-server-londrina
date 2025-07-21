import React from 'react';

export const ContainerFilter = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold text-gray-800 mb-3">{title}</h3>
      <div className="grid grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4">{children}</div>
    </div>
  );
};
