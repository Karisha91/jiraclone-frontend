import { Link } from 'react-router-dom';
import { Avatar } from './Avatar';
import { PriorityBars } from './PriorityBars';
import { StatusMark } from './StatusMark';
import { STATUSES, STATUS_LABEL, type Issue, type Status } from './types';

export interface IssueCardProps {
  issue: Issue;
  href: string;
  /** Moves the issue one step on. Works without dragging, so keep it. */
  onMove?: (status: Status) => void;
  /** Lifted look while the card is being dragged. */
  dragging?: boolean;
}

export function IssueCard({ issue, href, onMove, dragging }: IssueCardProps) {
  const next = STATUSES[STATUSES.indexOf(issue.status) + 1];
  return (
    <article className={dragging ? 'jc-issuecard is-dragging' : 'jc-issuecard'}>
      <div className="jc-issuecard__top">
        <span className="jc-key">#{issue.id}</span>
        <Avatar name={issue.assigneeUsername} src={issue.assigneeAvatarUrl} />
      </div>
      <Link className="jc-issuecard__title" to={href} draggable={false}>{issue.title}</Link>
      <div className="jc-issuecard__foot">
        <PriorityBars priority={issue.priority} withLabel />
        {next && onMove ? (
          <button type="button" className="jc-iconbutton jc-iconbutton--sm" aria-label={`Move issue ${issue.id} to ${STATUS_LABEL[next]}`} title={`Move to ${STATUS_LABEL[next]}`} onClick={() => onMove(next)}>
            <StatusMark status={issue.status} />
          </button>
        ) : (
          <span className="jc-issuecard__state"><StatusMark status={issue.status} /></span>
        )}
      </div>
    </article>
  );
}
