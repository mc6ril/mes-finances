import type { ReactNode } from 'react';

export type DescriptionItem = { label: string; value: ReactNode };

/** Libellés à gauche, valeurs (ou champs) alignées à droite. */
const DescriptionList = ({ items }: { items: DescriptionItem[] }) => (
  <dl className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 text-sm">
    {items.map((item) => (
      <div key={item.label} className="contents">
        <dt className="text-ink-secondary">{item.label}</dt>
        <dd className="text-right">{item.value}</dd>
      </div>
    ))}
  </dl>
);

export default DescriptionList;
