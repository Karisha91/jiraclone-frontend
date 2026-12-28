import { StatusMark } from './StatusMark';
import { STATUSES, STATUS_LABEL, type Status } from './types';

export interface StatusSummaryProps {
  counts: Record<Status, number>;
}

export function StatusSummary({ counts }: StatusSummaryProps) {
  const total = STATUSES.reduce((sum, s) => sum + counts[s], 0);
  return (
    <section className="jc-summary" aria-label="Issues by status">
      <div className="jc-summary__bar" aria-hidden="true">
        {STATUSES.filter((s) => counts[s] > 0).map((s) => (
          <span key={s} className={`jc-status--${s}`} style={{ flexGrow: counts[s] }} title={`${STATUS_LABEL[s]}: ${counts[s]} of ${total}`} />
        ))}
      </div>
      <dl>
        {STATUSES.map((s) => (
          <div key={s}><dt><StatusMark status={s} withLabel /></dt><dd>{counts[s]}</dd></div>
        ))}
      </dl>
    </section>
  );
}
