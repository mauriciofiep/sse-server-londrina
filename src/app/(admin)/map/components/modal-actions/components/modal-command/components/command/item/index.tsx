import { ReactNode } from 'react';
import { AccordionContent, AccordionItem, AccordionTrigger } from '~/components/ui/accordion';

export const NodeItem = ({
  title,
  value,
  children,
}: {
  title: string;
  value: string;
  children: ReactNode;
}) => {
  return (
    <AccordionItem value={value} className="bg-primary">
      <AccordionTrigger className="py-3 font-bold text-light">{title}</AccordionTrigger>
      <AccordionContent className="bg-white rounded border py-2 px-3">{children}</AccordionContent>
    </AccordionItem>
  );
};
