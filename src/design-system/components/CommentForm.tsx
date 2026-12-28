import * as React from 'react';
import { Button } from './Button';

export interface CommentFormProps {
  /** Resolve when saved: the box empties. Reject when it failed: the text stays. */
  onPost: (text: string) => Promise<void>;
}

export function CommentForm({ onPost }: CommentFormProps) {
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      await onPost(text.trim());
      setText('');
    } catch {
      // The caller shows the message. The text is kept so nothing is lost.
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="jc-box jc-commentform" onSubmit={submit}>
      <textarea className="jc-bare" rows={2} aria-label="Comment" placeholder="Add a comment" maxLength={255} value={text} onChange={(e) => setText(e.target.value)} />
      <Button type="submit" disabled={busy || !text.trim()}>Post</Button>
    </form>
  );
}
