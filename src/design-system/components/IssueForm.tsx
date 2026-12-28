import * as React from 'react';
import { Button } from './Button';
import { PriorityBars } from './PriorityBars';
import { Select } from './Select';
import { StatusMark } from './StatusMark';
import { PRIORITIES, PRIORITY_LABEL, STATUSES, STATUS_LABEL, type Priority, type Status } from './types';

export interface NewIssue {
  title: string;
  description: string;
  status: Status;
  priority: Priority;
}

export interface IssueFormProps {
  /** Given on the board, where the column decides it. Without it the form asks. */
  status?: Status;
  onCreate: (issue: NewIssue) => void;
  onCancel: () => void;
  /** True while the request runs. Stops a second click. */
  busy?: boolean;
}

export function IssueForm({ status, onCreate, onCancel, busy }: IssueFormProps) {
  const [draft, setDraft] = React.useState<NewIssue>({ title: '', description: '', status: status ?? 'TO_DO', priority: 'LOW' });
  const set = (change: Partial<NewIssue>) => setDraft({ ...draft, ...change });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.title.trim()) onCreate({ ...draft, title: draft.title.trim(), description: draft.description.trim() });
  };
  return (
    <form className="jc-box jc-issueform" onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onCancel()}>
      <input className="jc-bare" aria-label="Issue title" placeholder="Issue title" required autoFocus maxLength={255} value={draft.title} onChange={(e) => set({ title: e.target.value })} />
      <input className="jc-bare" aria-label="Issue description" placeholder="Issue description" maxLength={2000} value={draft.description} onChange={(e) => set({ description: e.target.value })} />
      <div className="jc-issueform__foot">
        {!status && (
          <Select label="Status" value={draft.status} mark={<StatusMark status={draft.status} />} onChange={(v) => set({ status: v as Status })} options={STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))} />
        )}
        <Select label="Priority" value={draft.priority} mark={<PriorityBars priority={draft.priority} />} onChange={(v) => set({ priority: v as Priority })} options={PRIORITIES.map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))} />
        <span className="jc-issueform__actions">
          <Button variant="quiet" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={busy}>Create issue</Button>
        </span>
      </div>
    </form>
  );
}
