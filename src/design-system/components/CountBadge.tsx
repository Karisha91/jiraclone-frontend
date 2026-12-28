
export interface CountBadgeProps {
  count: number;
  /** What is counted: "unread notifications". */
  label: string;
}

export function CountBadge({ count, label }: CountBadgeProps) {
  if (count < 1) return null;
  return (
    <span className="jc-badge">
      <span aria-hidden="true">{count > 99 ? '99+' : count}</span>
      <span className="jc-sr">{`${count} ${label}`}</span>
    </span>
  );
}
