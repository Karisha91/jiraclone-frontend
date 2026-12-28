import * as React from 'react';
import { Button } from './Button';

export interface ConfirmDialogProps {
  open: boolean;
  /** A question that names the item: "Delete Website relaunch?" */
  title: string;
  /** What else goes with it. */
  text: string;
  /** Repeats the verb: "Delete project". */
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}

export function ConfirmDialog({ open, title, text, confirmLabel, onConfirm, onCancel, busy }: ConfirmDialogProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const id = React.useId();
  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} className="jc-popover jc-dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`} onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-text`}>{text}</p>
      <div className="jc-dialog__foot">
        <Button variant="quiet" autoFocus onClick={onCancel}>Cancel</Button>
        <Button variant="danger" disabled={busy} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
