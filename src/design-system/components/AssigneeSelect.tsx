import { Avatar } from './Avatar';
import { Select } from './Select';
import type { Issue } from './types';

export interface AssigneeSelectProps {
  /** With the issue's number, if there is more than one on the page. */
  label: string;
  issue: Pick<Issue, 'assigneeUsername' | 'assigneeAvatarUrl'>;
  /** People who can be assigned. */
  people: { id: number; username: string }[];
  onAssign: (userId: number) => void;
  avatarSize?: 18 | 22;
}

export function AssigneeSelect({ label, issue, people, onAssign, avatarSize }: AssigneeSelectProps) {
  const person = people.find((p) => p.username === issue.assigneeUsername);
  // Someone who left the workspace can still have issues
  const other = person ? [] : [{ value: '', label: issue.assigneeUsername || 'Unassigned' }];
  return (
    <Select
      label={label}
      value={person ? String(person.id) : ''}
      mark={<Avatar name={issue.assigneeUsername} src={issue.assigneeAvatarUrl} size={avatarSize} />}
      onChange={(id) => id && onAssign(Number(id))}
      options={[...other, ...people.map((p) => ({ value: String(p.id), label: p.username }))]}
    />
  );
}
