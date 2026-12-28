import { PRIORITIES, PRIORITY_LABEL, type Priority } from './types';

export interface PriorityBarsProps {
  priority: Priority;
  /** Show the priority name next to the bars. */
  withLabel?: boolean;
}

const BARS = [[2, 8, 4], [5.75, 5, 7], [9.5, 2, 10]];

export function PriorityBars({ priority, withLabel }: PriorityBarsProps) {
  const lit = PRIORITIES.indexOf(priority) + 1;
  return (
    <span className="jc-mark">
      <svg className={priority === 'CRITICAL' ? 'jc-bars jc-bars--critical' : 'jc-bars'} width="14" height="14" viewBox="0 0 14 14" role={withLabel ? undefined : 'img'} aria-hidden={withLabel} aria-label={withLabel ? undefined : `${PRIORITY_LABEL[priority]} priority`}>
        {BARS.map(([x, y, h], i) => (
          <rect key={x} className={i < lit ? 'is-on' : undefined} x={x} y={y} width="2.5" height={h} rx="1" />
        ))}
      </svg>
      {withLabel && PRIORITY_LABEL[priority]}
    </span>
  );
}
