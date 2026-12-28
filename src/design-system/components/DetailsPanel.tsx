import * as React from 'react';

export interface DetailsPanelProps {
  title?: string;
  rows: { label: string; value: React.ReactNode }[];
}

export function DetailsPanel({ title = 'Details', rows }: DetailsPanelProps) {
  return (
    <section className="jc-box jc-details" aria-label={title}>
      <h2>{title}</h2>
      <dl>
        {rows.map((row) => (
          <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>
        ))}
      </dl>
    </section>
  );
}
