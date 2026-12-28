import { Link } from 'react-router-dom';
import { Avatar } from './Avatar';
import { IconButton } from './IconButton';

export interface MemberRowProps {
  username: string;
  email?: string;
  avatarUrl?: string | null;
  /** Owner, Admin, Developer or User. */
  role: string;
  href: string;
  /** Leave out for the owner and for people who may not remove members. */
  onRemove?: () => void;
}

export function MemberRow({ username, email, avatarUrl, role, href, onRemove }: MemberRowProps) {
  return (
    <div className="jc-row jc-row--member">
      <Avatar name={username} src={avatarUrl} />
      <Link className="jc-row__title" to={href}>{username}</Link>
      {email && <span className="jc-row__note">{email}</span>}
      <span className="jc-row__count">{role}</span>
      {onRemove ? <IconButton icon="x" label={`Remove ${username}`} onClick={onRemove} /> : <span className="jc-row__gap" />}
    </div>
  );
}
