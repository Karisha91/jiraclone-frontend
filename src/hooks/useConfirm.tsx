import { useState, type ReactNode } from "react";
import { ConfirmDialog } from "../design-system/components";

interface Question {
  title: string;
  text: string;
  confirmLabel: string;
  /** Shows its own error message. The dialog closes when it is done. */
  onConfirm: () => Promise<void>;
}

/** Asks before something is deleted. Returns a function that asks, and the dialog to put on the page. */
export function useConfirm(): [ask: (question: Question) => void, dialog: ReactNode] {
  // The question stays when the dialog closes, so its text does not disappear first
  const [question, setQuestion] = useState<Question | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const ask = (next: Question) => {
    setQuestion(next);
    setOpen(true);
  };
  const confirm = async () => {
    setBusy(true);
    await question?.onConfirm();
    setBusy(false);
    setOpen(false);
  };

  const dialog = question && (
    <ConfirmDialog
      open={open}
      busy={busy}
      title={question.title}
      text={question.text}
      confirmLabel={question.confirmLabel}
      onConfirm={confirm}
      onCancel={() => setOpen(false)}
    />
  );
  return [ask, dialog];
}
