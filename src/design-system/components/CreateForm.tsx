import * as React from 'react';
import { Button } from './Button';
import { Field } from './Field';

export interface NewItem {
  name: string;
  description: string;
}

export interface CreateFormProps {
  /** What is made: "project". */
  what: string;
  onCreate: (item: NewItem) => void;
  onCancel: () => void;
  /** True while the request runs. Stops a second click. */
  busy?: boolean;
  /** Shortest name that the server takes. */
  minName?: number;
  needsDescription?: boolean;
  maxDescription?: number;
}

/** Name and description, as the first card of a grid. */
export function CreateForm({ what, onCreate, onCancel, busy, minName = 1, needsDescription, maxDescription }: CreateFormProps) {
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [tried, setTried] = React.useState(false);
  const tooShort = name.trim().length < minName;
  const nameError = minName > 1 ? `Use at least ${minName} characters` : 'Enter a name';
  const noDescription = needsDescription && !description.trim();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!tooShort && !noDescription && !busy) onCreate({ name: name.trim(), description: description.trim() });
  };
  return (
    <form className="jc-box jc-createform" aria-label={`New ${what}`} noValidate onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onCancel()}>
      <Field label="Name" value={name} onChange={setName} required autoFocus maxLength={100} error={tried && tooShort ? nameError : undefined} />
      <Field label="Description" value={description} onChange={setDescription} required={needsDescription} maxLength={maxDescription} error={tried && noDescription ? 'Enter a description' : undefined} />
      <span className="jc-createform__actions">
        <Button variant="quiet" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={busy}>Create {what}</Button>
      </span>
    </form>
  );
}
