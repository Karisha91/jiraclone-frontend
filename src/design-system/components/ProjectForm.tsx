import * as React from 'react';
import { Button } from './Button';
import { Field } from './Field';

export interface NewProject {
  name: string;
  description: string;
}

export interface ProjectFormProps {
  onCreate: (project: NewProject) => void;
  onCancel: () => void;
  /** True while the request runs. Stops a second click. */
  busy?: boolean;
}

const MIN_NAME = 3;

export function ProjectForm({ onCreate, onCancel, busy }: ProjectFormProps) {
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [tried, setTried] = React.useState(false);
  const tooShort = name.trim().length < MIN_NAME;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!tooShort && !busy) onCreate({ name: name.trim(), description: description.trim() });
  };
  return (
    <form className="jc-box jc-projectform" aria-label="New project" noValidate onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onCancel()}>
      <Field label="Name" value={name} onChange={setName} required autoFocus maxLength={100} error={tried && tooShort ? `Use at least ${MIN_NAME} characters` : undefined} />
      <Field label="Description" value={description} onChange={setDescription} maxLength={500} />
      <span className="jc-projectform__actions">
        <Button variant="quiet" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={busy}>Create project</Button>
      </span>
    </form>
  );
}
