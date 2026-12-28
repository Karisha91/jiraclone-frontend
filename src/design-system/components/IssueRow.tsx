import { Link } from 'react-router-dom';
import { PriorityBars } from './PriorityBars';
import { StatusMark } from './StatusMark';
import type { Issue } from './types';

export interface IssueRowProps {
  issue: Issue;
  href: string;
}

export function IssueRow({ issue, href }: IssueRowProps) {
  return (
    <Link className="jc-row" to={href}>
      <span className="jc-key">#{issue.id}</span>
      <PriorityBars priority={issue.priority} />
      <span className="jc-row__title">{issue.title}</span>
      <StatusMark status={issue.status} withLabel />
    </Link>
  );
}
