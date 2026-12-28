import * as React from 'react';
import { EmptyState } from './EmptyState';
import { IconButton } from './IconButton';
import { StatusMark } from './StatusMark';
import { STATUS_LABEL, type Status } from './types';

export interface BoardColumnProps {
  status: Status;
  count: number;
  onAdd?: () => void;
  /** A card is being dragged over this column. */
  dropTarget?: boolean;
  /** IssueCards, and an IssueForm while adding. */
  children?: React.ReactNode;
}

export function BoardColumn({ status, count, onAdd, dropTarget, children }: BoardColumnProps) {
  return (
    <section className={dropTarget ? 'jc-column is-target' : 'jc-column'} aria-label={STATUS_LABEL[status]}>
      <div className="jc-column__head">
        <StatusMark status={status} />
        <h2>{STATUS_LABEL[status]}</h2>
        <span>{count}</span>
        {onAdd && <IconButton icon="plus" label={`Add issue to ${STATUS_LABEL[status]}`} onClick={onAdd} />}
      </div>
      {children}
      {count === 0 && <EmptyState framed text="No issues" />}
    </section>
  );
}
