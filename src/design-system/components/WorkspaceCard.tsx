import { Link } from 'react-router-dom';

export interface WorkspaceCardProps {
  name: string;
  description: string;
  href: string;
  /** With the owner. */
  members: number;
}

export function WorkspaceCard({ name, description, href, members }: WorkspaceCardProps) {
  return (
    <article className="jc-projectcard jc-workspacecard">
      <div className="jc-projectcard__head">
        <h2><Link to={href}>{name}</Link></h2>
      </div>
      <p className="jc-workspacecard__text">{description}</p>
      <p>{members} {members === 1 ? 'member' : 'members'}</p>
    </article>
  );
}
