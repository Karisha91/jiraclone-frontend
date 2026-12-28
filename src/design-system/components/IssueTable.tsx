import { Link } from 'react-router-dom';
import { Avatar } from './Avatar';
import { EmptyState } from './EmptyState';
import { IconButton } from './IconButton';
import { PriorityBars } from './PriorityBars';
import { Select } from './Select';
import { StatusMark } from './StatusMark';
import type { Issue } from './types';

export interface IssueTableProps {
  issues: Issue[];
  hrefFor: (issue: Issue) => string;
  /** People who can be assigned. */
  people: { id: number; username: string }[];
  onAssign: (issue: Issue, userId: number) => void;
  /** Leave out for people who may not delete. */
  onDelete?: (issue: Issue) => void;
}

export function IssueTable({ issues, hrefFor, people, onAssign, onDelete }: IssueTableProps) {
  if (!issues.length) return <EmptyState text="No matching issues" />;
  return (
    <div className="jc-tablewrap">
      <table className="jc-table">
        <thead>
          <tr>
            <th scope="col">Key</th><th scope="col" className="jc-table__wide">Title</th><th scope="col">Status</th><th scope="col">Priority</th><th scope="col">Assignee</th>
            {onDelete && <th scope="col"><span className="jc-sr">Delete</span></th>}
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => {
            const person = people.find((p) => p.username === issue.assigneeUsername);
            return (
              <tr key={issue.id}>
                <td className="jc-key">#{issue.id}</td>
                <th scope="row"><Link to={hrefFor(issue)}>{issue.title}</Link></th>
                <td><StatusMark status={issue.status} withLabel /></td>
                <td><PriorityBars priority={issue.priority} withLabel /></td>
                <td>
                  <Select label={`Assignee of issue ${issue.id}`} value={person ? String(person.id) : ''} mark={<Avatar name={issue.assigneeUsername} src={issue.assigneeAvatarUrl} />} onChange={(id) => id && onAssign(issue, Number(id))}
                    options={[...(person ? [] : [{ value: '', label: 'Unassigned' }]), ...people.map((p) => ({ value: String(p.id), label: p.username }))]} />
                </td>
                {onDelete && <td><IconButton icon="trash" label={`Delete issue ${issue.id}`} onClick={() => onDelete(issue)} /></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
