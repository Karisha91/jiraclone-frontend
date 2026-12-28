import { Icon } from './Icon';

export interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ label, value, onChange }: SearchFieldProps) {
  return (
    <label className="jc-search">
      <Icon name="search" size={14} />
      <input type="search" aria-label={label} placeholder="Search" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
