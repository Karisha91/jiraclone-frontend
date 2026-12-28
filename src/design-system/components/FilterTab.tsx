import * as React from 'react';

export interface FilterTabProps {
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}

export function FilterTab({ selected, onSelect, children }: FilterTabProps) {
  return (
    <button type="button" className="jc-tab" aria-pressed={selected} onClick={onSelect}>
      {children}
    </button>
  );
}
