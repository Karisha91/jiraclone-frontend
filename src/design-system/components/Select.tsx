import * as React from 'react';
import { Icon } from './Icon';

export interface SelectProps {
  /** Read by screen readers. The visible text is the chosen option. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  /** A StatusMark, PriorityBars or Avatar that matches the value. */
  mark?: React.ReactNode;
  disabled?: boolean;
}

export function Select({ label, value, onChange, options, mark, disabled }: SelectProps) {
  return (
    <span className="jc-select">
      {mark}
      <select aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <Icon name="chevron-down" size={14} />
    </span>
  );
}
