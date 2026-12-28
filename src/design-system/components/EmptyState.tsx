import * as React from 'react';

export interface EmptyStateProps {
  text: string;
  /** Dashed outline, for a place where a card can be dropped. */
  framed?: boolean;
  /** A Button that fixes it: "New project", "Try again". */
  action?: React.ReactNode;
}

export function EmptyState({ text, framed, action }: EmptyStateProps) {
  return (
    <div className={framed ? 'jc-empty jc-empty--framed' : 'jc-empty'}>
      <p>{text}</p>
      {action}
    </div>
  );
}
