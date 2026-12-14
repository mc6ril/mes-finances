type LegendItem = { label: string; color: string; dashed?: boolean };

type LegendProps = { items: LegendItem[] };

const Legend = ({ items }: LegendProps) => (
  <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1">
    {items.map((item) => (
      <li key={item.label} className="flex items-center gap-1.5 text-xs text-ink-secondary">
        <svg width="20" height="4" className="shrink-0" aria-hidden>
          <line
            x1="0"
            y1="2"
            x2="20"
            y2="2"
            stroke={item.color}
            strokeWidth={item.dashed ? 2 : 3}
            strokeDasharray={item.dashed ? '4 3' : undefined}
            strokeLinecap="round"
          />
        </svg>
        {item.label}
      </li>
    ))}
  </ul>
);

export default Legend;
