import * as React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';

export interface PageHeaderProps {
  title: string;
  /** The page above this one. Makes a breadcrumb. */
  parent?: { label: string; href: string };
  /** Short grey text after the title: "Audit logs". */
  note?: string;
  /** Buttons at the right. At most one primary. */
  actions?: React.ReactNode;
}

export function PageHeader({ title, parent, note, actions }: PageHeaderProps) {
  return (
    <header className="jc-pageheader">
      <div className="jc-pageheader__title">
        {parent && (
          <>
            <Link to={parent.href}>{parent.label}</Link>
            <Icon name="chevron-right" size={14} />
          </>
        )}
        <h1>{title}</h1>
        {note && <span>{note}</span>}
      </div>
      {actions}
    </header>
  );
}
