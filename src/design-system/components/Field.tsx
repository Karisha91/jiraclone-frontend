import * as React from 'react';

export interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password';
  /** Makes it a text area with this many rows. */
  rows?: number;
  /** One sentence that says how to fix it. Turns the edge red. */
  error?: string;
  hint?: string;
  required?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
  maxLength?: number;
}

export function Field({ label, value, onChange, type = 'text', rows, error, hint, required, autoComplete, autoFocus, maxLength }: FieldProps) {
  const id = React.useId();
  const note = error || hint;
  const shared = {
    id, value, required, autoComplete, autoFocus, maxLength, className: 'jc-field__input',
    'aria-invalid': !!error,
    'aria-describedby': note ? `${id}-note` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <div className="jc-field">
      <label htmlFor={id}>{label}</label>
      {rows ? <textarea rows={rows} {...shared} /> : <input type={type} {...shared} />}
      {note && <p id={`${id}-note`} className={error ? 'jc-field__error' : 'jc-field__hint'}>{note}</p>}
    </div>
  );
}
