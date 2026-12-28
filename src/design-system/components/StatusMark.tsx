import { STATUS_LABEL, type Status } from './types';

export interface StatusMarkProps {
  status: Status;
  /** Show the status name next to the mark. */
  withLabel?: boolean;
}

/** The square fills up as the work moves on, so the state reads without colour. */
const FILL: Record<Status, [y: number, height: number]> = { TO_DO: [10, 0], IN_PROGRESS: [7, 3], IN_REVIEW: [5.5, 4.5], DONE: [4, 6] };

export function StatusMark({ status, withLabel }: StatusMarkProps) {
  const [y, height] = FILL[status];
  return (
    <span className={`jc-mark jc-status--${status}`}>
      <svg width="14" height="14" viewBox="0 0 14 14" role={withLabel ? undefined : 'img'} aria-hidden={withLabel} aria-label={withLabel ? undefined : STATUS_LABEL[status]}>
        <rect className="jc-mark__edge" x="1.5" y="1.5" width="11" height="11" rx="3" />
        <rect className="jc-mark__fill" x="4" y={y} width="6" height={height} rx="1" />
      </svg>
      {withLabel && STATUS_LABEL[status]}
    </span>
  );
}
