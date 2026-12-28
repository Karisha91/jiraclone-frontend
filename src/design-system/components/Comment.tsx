import * as React from 'react';
import { Avatar } from './Avatar';
import { IconButton } from './IconButton';

export interface CommentProps {
  author: string;
  avatarUrl?: string | null;
  /** Ready to show: "Dec 28, 11:14". */
  time: string;
  children: React.ReactNode;
  /** Leave out for people who may not delete it. */
  onDelete?: () => void;
}

export function Comment({ author, avatarUrl, time, children, onDelete }: CommentProps) {
  return (
    <article className="jc-box jc-comment">
      <div className="jc-comment__head">
        <Avatar name={author} src={avatarUrl} />
        <strong>{author}</strong>
        <span>{time}</span>
        {onDelete && <IconButton icon="trash" label={`Delete comment by ${author}`} onClick={onDelete} />}
      </div>
      <p>{children}</p>
    </article>
  );
}
