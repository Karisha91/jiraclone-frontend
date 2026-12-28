import * as React from 'react';
import { Link } from 'react-router-dom';

export interface FilterTabProps {
  selected: boolean;
  onSelect?: () => void;
  /** Makes it a link, for a tab that is a page of its own. */
  href?: string;
  children: React.ReactNode;
}

export function FilterTab({ selected, onSelect, href, children }: FilterTabProps) {
  if (href) return <Link className="jc-tab" to={href} aria-current={selected ? 'page' : undefined}>{children}</Link>;
  return (
    <button type="button" className="jc-tab" aria-pressed={selected} onClick={onSelect}>
      {children}
    </button>
  );
}
